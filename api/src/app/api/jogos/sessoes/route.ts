import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { sanitizarMetricas } from '@/lib/modulo';
import { bodyOf, canClinical, err, json, patientScope } from '@/lib/api';

export async function GET() {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!canClinical(s)) return err('Sem permissao', 403);
  return json(await db.sessaoJogo.findMany({ where: { atribuicao: { paciente: patientScope(s) } }, orderBy: { createdAt: 'asc' }, take: 1000 }));
}
const schema = z.object({ atribuicaoId: z.string(), metricas: z.record(z.unknown()), parametros: z.record(z.number()).optional(), duracaoS: z.number().int().min(0).max(7200).optional() });
/** Sessao jogada pelo paciente: so as metricas declaradas no manifesto sao gravadas */
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!canClinical(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const a = await db.atribuicaoJogo.findFirst({ where: { id: p.data.atribuicaoId, ativo: true, paciente: patientScope(s) } }); if (!a) return err('Nao encontrado', 404);
  const mod = await db.moduloJogo.findUnique({ where: { id: a.jogoId } }); if (!mod || mod.status !== 'APROVADO') return err('Jogo nao aprovado', 409);
  const metricas = sanitizarMetricas(mod.manifesto as never, p.data.metricas); if (!Object.keys(metricas).length) return err('Metricas invalidas', 422);
  const r = await db.sessaoJogo.create({ data: { pacienteId: a.pacienteId, atribuicaoId: a.id, jogoId: a.jogoId, metricas, parametros: (p.data.parametros ?? a.parametros) as object, duracaoS: p.data.duracaoS } });
  await audit(s, 'SESSAO_JOGO', 'SessaoJogo', r.id, req, { jogo: a.jogoId });
  return json(r, 201);
}
