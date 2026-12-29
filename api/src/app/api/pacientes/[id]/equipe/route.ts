import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isFisio, isProf, json, ownPatient } from '@/lib/api';

type Ctx = { params: { id: string } };
const ROLES: Record<string, string[]> = { MEDICO: ['MEDICO'], NUTRICIONISTA: ['NUTRICIONISTA'], FISIOTERAPEUTA: ['FISIOTERAPEUTA_GENERALISTA', 'FISIOTERAPEUTA_ESPECIALISTA'] };

export async function GET(_: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s) || !(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  return json(await db.equipePaciente.findMany({ where: { pacienteId: params.id }, include: { usuario: { select: { id: true, nome: true, email: true, role: true } } } }));
}
const add = z.object({ email: z.string().email(), papel: z.enum(['MEDICO', 'NUTRICIONISTA', 'FISIOTERAPEUTA']) });
/** Adiciona um profissional ja cadastrado a equipe (medico ou fisioterapeuta do paciente) */
export async function POST(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isFisio(s)) return err('Sem permissao', 403);
  const p = add.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  const u = await db.usuario.findFirst({ where: { email: p.data.email.toLowerCase(), ativo: true, role: { in: ROLES[p.data.papel] as never[] } } });
  if (!u) return err('Profissional nao encontrado com esse perfil', 404);
  const m = await db.equipePaciente.upsert({ where: { pacienteId_usuarioId: { pacienteId: params.id, usuarioId: u.id } }, create: { pacienteId: params.id, usuarioId: u.id, papel: p.data.papel }, update: { papel: p.data.papel } });
  await audit(s, 'ADICIONAR_EQUIPE', 'Paciente', params.id, req, { papel: p.data.papel });
  return json(m, 201);
}
export async function DELETE(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isFisio(s) || !(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  const uid = new URL(req.url).searchParams.get('usuarioId'); if (!uid) return err('Informe usuarioId', 400);
  const r = await db.equipePaciente.deleteMany({ where: { pacienteId: params.id, usuarioId: uid } });
  await audit(s, 'REMOVER_EQUIPE', 'Paciente', params.id, req);
  return json({ removidos: r.count });
}
