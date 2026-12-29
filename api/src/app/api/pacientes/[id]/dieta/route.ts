import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, err, canDieta, json, ownPatient } from '@/lib/api';

type Ctx = { params: { id: string } };
const plano = z.object({ modelo: z.enum(['renal', 'hta', 'sarc', 'resp', 'sport']), metas: z.record(z.number()), cardapio: z.array(z.array(z.string().max(30)).max(12)).length(5) });
const registro = z.object({ data: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), valor: z.record(z.boolean()) });
export async function GET(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  await audit(s, 'LER_DIETA', 'Paciente', params.id, req);
  return json(await db.planoDieta.findUnique({ where: { pacienteId: params.id } }));
}
/** Plano definido por profissional (fisioterapeuta; medico/nutricionista entram como perfis na evolucao) */
export async function PUT(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!canDieta(s)) return err('Sem permissao', 403);
  const p = plano.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  const r = await db.planoDieta.upsert({ where: { pacienteId: params.id }, create: { ...p.data, pacienteId: params.id, definidoPorId: s.sub }, update: { ...p.data, definidoPorId: s.sub } });
  await audit(s, 'SALVAR_DIETA', 'Paciente', params.id, req);
  return json(r);
}
/** Registro diario feito pelo paciente, cuidador ou profissional */
export async function PATCH(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  const p = registro.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  const atual = await db.planoDieta.findUnique({ where: { pacienteId: params.id } }); if (!atual) return err('Plano inexistente', 404);
  const regs = { ...(atual.registros as Record<string, unknown>), [p.data.data]: p.data.valor };
  const r = await db.planoDieta.update({ where: { pacienteId: params.id }, data: { registros: regs as object } });
  await audit(s, 'REGISTRAR_DIETA', 'Paciente', params.id, req);
  return json(r);
}
