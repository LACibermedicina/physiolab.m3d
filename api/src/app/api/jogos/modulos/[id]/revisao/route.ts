import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, canModulo, err, json } from '@/lib/api';

const schema = z.object({ decisao: z.enum(['APROVADO', 'REJEITADO']), nota: z.string().max(1000).default(''), hash: z.string().length(64) });
/** Revisao de modulo (duas chaves): quem instalou nao aprova; a decisao vale para o hash revisado */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!canModulo(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const m = await db.moduloJogo.findUnique({ where: { id: params.id } }); if (!m) return err('Nao encontrado', 404);
  if (m.instaladoPorId === s.sub) return err('Quem instalou o modulo nao pode aprova-lo: peca a outro revisor', 403);
  if (m.hashSha256 !== p.data.hash) return err('O conteudo do modulo mudou desde a sua revisao', 409);
  if (p.data.decisao === 'REJEITADO' && p.data.nota.trim().length < 5) return err('Informe o motivo da rejeicao', 422);
  const r = await db.moduloJogo.update({ where: { id: m.id }, data: { status: p.data.decisao, revisadoPorId: s.sub, revisadoPorNome: s.nome, revisadoEm: new Date(), notaRevisao: p.data.nota } });
  await audit(s, 'REVISAR_MODULO', 'ModuloJogo', m.id, req, { decisao: p.data.decisao, hash: m.hashSha256 });
  return json({ id: r.id, status: r.status });
}
