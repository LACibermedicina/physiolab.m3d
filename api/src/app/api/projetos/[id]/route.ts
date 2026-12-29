import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isProf, json } from '@/lib/api';

type Ctx = { params: { id: string } };
export async function GET(_: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const pj = await db.projeto.findFirst({ where: { id: params.id, OR: [{ publico: true }, { membros: { some: { usuarioId: s.sub } } }] },
    include: { membros: { include: { usuario: { select: { id: true, nome: true } } } }, tarefas: true } });
  return pj ? json(pj) : err('Nao encontrado', 404);
}
const patch = z.object({ etapa: z.number().int().min(0).max(6).optional(), protocoloId: z.string().optional(), objetivo: z.string().max(2000).optional(), buscaColaboradores: z.boolean().optional() });
export async function PATCH(req: Request, { params }: Ctx) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = patch.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const ok = await db.projeto.findFirst({ where: { id: params.id, membros: { some: { usuarioId: s.sub } } }, select: { id: true } });
  if (!ok) return err('Nao encontrado', 404);
  const pj = await db.projeto.update({ where: { id: params.id }, data: p.data });
  await audit(s, 'ATUALIZAR_PROJETO', 'Projeto', pj.id, req, { campos: Object.keys(p.data) });
  return json(pj);
}
