import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isProf, json } from '@/lib/api';

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = z.object({ texto: z.string().min(1).max(2000) }).safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await db.ticketMelhoria.findUnique({ where: { id: params.id }, select: { id: true } }))) return err('Nao encontrado', 404);
  const c = await db.comentarioTicket.create({ data: { ticketId: params.id, texto: p.data.texto, autorId: s.sub, autorNome: s.nome } });
  await audit(s, 'COMENTAR_TICKET', 'TicketMelhoria', params.id, req);
  return json(c, 201);
}
