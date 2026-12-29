import { z } from 'zod';
import { ask } from '@/lib/ai';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { scrub } from '@/lib/anon';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isFisio, json, ownPatient } from '@/lib/api';

const proposta = z.object({ id: z.string().max(40), freq: z.number().int().min(1).max(7), series: z.number().int().min(1).max(10), reps: z.number().int().min(1).max(50), rpe: z.number().min(1).max(10), exercicios: z.array(z.string().max(60)).min(1).max(15) });
const schema = z.object({ pacienteId: z.string(), objetivos: z.array(z.string().max(60)).min(1).max(8), observacoes: z.string().max(2000).optional(), restricoes: z.array(z.string().max(300)).max(10).default([]), propostas: z.array(proposta).min(1).max(5) });
const SYSTEM = 'Voce avalia propostas de treino em fisioterapia. Considere a historia clinica, as restricoes e os objetivos definidos pelo profissional. Para cada proposta devolva SOMENTE JSON: {"avaliacoes":[{"id":string,"seguranca":0-100,"alinhamento":0-100,"progressao":0-100,"adesao":0-100,"justificativa":string,"viola_restricao":boolean}],"recomendada":string}. Recuse (viola_restricao=true) propostas que contrariem as restricoes. Nao invente dados clinicos. Sao sugestoes para revisao do profissional, nao prescricao.';

/** Avaliacao das propostas por IA (failsafe), usando historia clinica anonimizada, restricoes e objetivos do profissional */
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isFisio(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const pac = await ownPatient(s, p.data.pacienteId); if (!pac) return err('Nao encontrado', 404);
  const caso = await db.casoClinico.findUnique({ where: { pacienteId: pac.id } });
  const historia = scrub([caso?.historia, pac.historicoClinico].filter(Boolean).join('\n'), pac.nome);
  const prompt = `HISTORIA (anonimizada): ${historia || '-'}\nOBJETIVOS: ${p.data.objetivos.join(', ')}\nOBSERVACOES DO PROFISSIONAL: ${scrub(p.data.observacoes ?? '-', pac.nome)}\nRESTRICOES: ${p.data.restricoes.join('; ') || '-'}\nPROPOSTAS: ${JSON.stringify(p.data.propostas)}`;
  try {
    const r = await ask({ system: SYSTEM, prompt, json: true, sensivel: true });
    await audit(s, 'IA_AVALIAR_TREINO', 'Paciente', pac.id, req, { provider: r.provider, propostas: p.data.propostas.length });
    return json({ provider: r.provider, avaliacao: JSON.parse(r.text.replace(/```json|```/g, '').trim()) });
  } catch (e) { return err((e as Error).message, 502); }
}
