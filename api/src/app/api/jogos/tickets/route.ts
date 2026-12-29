import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, canClinical, err, isGestor, isProf, json, ownPatient } from '@/lib/api';

export async function GET() {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s) && !isGestor(s)) return err('Sem permissao', 403);
  return json(await db.ticketMelhoria.findMany({ include: { comentarios: { orderBy: { createdAt: 'asc' } } }, orderBy: { createdAt: 'desc' }, take: 300 }));
}
const schema = z.object({ tipo: z.enum(['bug', 'idea', 'newg', 'adj']), prioridade: z.enum(['low', 'mid', 'high']).default('mid'), titulo: z.string().min(3).max(160), descricao: z.string().max(4000).default(''), jogoId: z.string().max(40).optional(), pacienteId: z.string().optional() });
/** Ticket de melhoria continua: ideia, problema, pedido de novo jogo ou ajuste do metodo, ligado a um jogo e/ou ao caso ativo */
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s) || !canClinical(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (p.data.pacienteId && !(await ownPatient(s, p.data.pacienteId))) return err('Nao encontrado', 404);
  const t = await db.ticketMelhoria.create({ data: { ...p.data, autorId: s.sub, autorNome: s.nome } });
  await audit(s, 'CRIAR_TICKET', 'TicketMelhoria', t.id, req, { tipo: t.tipo });
  return json(t, 201);
}
