import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isFisio, json, ownPatient } from '@/lib/api';

type Ctx = { params: { id: string } };
const plano = z.object({ dados: z.record(z.unknown()) });
const registro = z.object({ data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), valor: z.object({ concluidos: z.array(z.string().max(40)).max(20), rpe: z.number().min(1).max(10).nullable() }) });
export async function GET(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  await audit(s, 'LER_TREINO', 'Paciente', params.id, req);
  return json(await db.planoTreino.findUnique({ where: { pacienteId: params.id } }));
}
/** Plano definido por profissional (fisioterapeuta; medico/nutricionista entram como perfis na evolucao) */
export async function PUT(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isFisio(s)) return err('Sem permissao', 403);
  const p = plano.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  const dados = p.data.dados as Prisma.InputJsonObject;
  const r = await db.planoTreino.upsert({ where: { pacienteId: params.id }, create: { dados, pacienteId: params.id, aprovadoPorId: s.sub }, update: { dados, aprovadoPorId: s.sub } });
  await audit(s, 'SALVAR_TREINO', 'Paciente', params.id, req);
  return json(r);
}
/** Registro diario feito pelo paciente, cuidador ou profissional */
export async function PATCH(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  const p = registro.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  const atual = await db.planoTreino.findUnique({ where: { pacienteId: params.id } }); if (!atual) return err('Plano inexistente', 404);
  const regs = { ...(atual.registros as Record<string, unknown>), [p.data.data]: p.data.valor };
  const r = await db.planoTreino.update({ where: { pacienteId: params.id }, data: { registros: regs as object } });
  await audit(s, 'REGISTRAR_TREINO', 'Paciente', params.id, req);
  return json(r);
}
