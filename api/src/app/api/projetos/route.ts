import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isProf, json } from '@/lib/api';

export async function GET() {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  return json(await db.projeto.findMany({ where: { OR: [{ publico: true }, { membros: { some: { usuarioId: s.sub } } }] },
    include: { membros: { include: { usuario: { select: { id: true, nome: true, instituicao: true } } } }, tarefas: true }, orderBy: { createdAt: 'desc' }, take: 100 }));
}
const schema = z.object({ titulo: z.string().min(3).max(300), area: z.string().max(40), objetivo: z.string().max(2000).optional(), protocoloId: z.string().optional(), publico: z.boolean().default(true) });
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const pj = await db.projeto.create({ data: { ...p.data, liderId: s.sub, membros: { create: { usuarioId: s.sub, papel: 'lider' } } } });
  await audit(s, 'CRIAR_PROJETO', 'Projeto', pj.id, req);
  return json(pj, 201);
}
