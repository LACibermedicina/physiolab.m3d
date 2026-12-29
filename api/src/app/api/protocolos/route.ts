import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { rankProtocolos } from '@/lib/rank';
import { bodyOf, err, isProf, json } from '@/lib/api';

export async function GET(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const u = await db.usuario.findUnique({ where: { id: s.sub }, select: { especialidadePesq: true, nivelPesq: true } });
  const todos = await db.protocolo.findMany({ where: { OR: [{ donoId: null }, { donoId: s.sub }] } });
  const lista = todos.map((p) => ({ ...p, tier: p.donoId ? 'own' : p.tier }));
  return json(rankProtocolos(lista, { especialidade: u?.especialidadePesq ?? 'orto', nivel: u?.nivelPesq ?? 'esp' }, new URL(req.url).searchParams.get('global') === '1'));
}
const schema = z.object({ titulo: z.string().min(2).max(160), conteudo: z.string().max(20000).optional(), escopo: z.enum(['rct', 'sr', 'obs', 'case', 'cl', 'eth']).default('cl') });
/** Protocolo proprio do usuario (prioridade maxima nas sugestoes) */
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const pr = await db.protocolo.create({ data: { id: 'u-' + crypto.randomUUID(), titulo: p.data.titulo, conteudo: p.data.conteudo, escopo: p.data.escopo, tier: 'own', especialidades: ['*'], niveis: ['grad', 'esp', 'dr'], donoId: s.sub } });
  await audit(s, 'CRIAR_PROTOCOLO', 'Protocolo', pr.id, req);
  return json(pr, 201);
}
