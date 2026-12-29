import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, canModulo, err, isProf, json } from '@/lib/api';

const schema = z.object({ status: z.enum(['ABERTO', 'ANALISE', 'DESENV', 'CONCLUIDO']).optional(), voto: z.boolean().optional() });
/** Voto (qualquer profissional, alterna) e mudanca de status (medico ou gestor: curadoria) */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s) && !canModulo(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (p.data.status && !canModulo(s)) return err('Somente medico ou gestor alteram o status', 403);
  const t = await db.ticketMelhoria.findUnique({ where: { id: params.id } }); if (!t) return err('Nao encontrado', 404);
  const v = new Set((t.votantes as string[]) ?? []); if (p.data.voto) { if (v.has(s.sub)) v.delete(s.sub); else v.add(s.sub); }
  const r = await db.ticketMelhoria.update({ where: { id: t.id }, data: { ...(p.data.status ? { status: p.data.status } : {}), ...(p.data.voto ? { votantes: [...v] } : {}) } });
  await audit(s, 'ATUALIZAR_TICKET', 'TicketMelhoria', t.id, req, { status: p.data.status, voto: p.data.voto });
  return json(r);
}
