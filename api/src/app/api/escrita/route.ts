import { z } from 'zod';
import { ask } from '@/lib/ai';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { scrub } from '@/lib/anon';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isProf, json } from '@/lib/api';

const SECOES = ['abs', 'intro', 'meth', 'res', 'disc'] as const;
const IDIOMA = { pt: 'portugues do Brasil', es: 'espanhol', en: 'ingles' } as const;
const draft = z.object({ projetoId: z.string(), secao: z.enum(SECOES), protocoloId: z.string().optional(), idioma: z.enum(['pt', 'es', 'en']).default('pt'), texto: z.string().max(12000).optional() });

/** Rascunho de secao com IA (failsafe Gemini -> OpenAI -> Pollinations -> Claude), guiado pelo protocolo e pelo nivel do usuario */
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = draft.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const pj = await db.projeto.findFirst({ where: { id: p.data.projetoId, membros: { some: { usuarioId: s.sub } } } });
  if (!pj) return err('Nao encontrado', 404);
  const [u, pr] = await Promise.all([
    db.usuario.findUnique({ where: { id: s.sub }, select: { nivelPesq: true, especialidadePesq: true } }),
    db.protocolo.findFirst({ where: { id: p.data.protocoloId ?? pj.protocoloId ?? '', OR: [{ donoId: null }, { donoId: s.sub }] } }),
  ]);
  const system = `Voce e um assistente de redacao cientifica para fisioterapeutas pesquisadores. Siga o protocolo/guideline "${pr?.titulo ?? 'IMRaD'}"${pr?.org ? ` (${pr.org})` : ''}${pr?.conteudo ? `, cujas instrucoes do autor sao: ${pr.conteudo.slice(0, 3000)}` : ''}. Nivel do autor: ${u?.nivelPesq}; especialidade: ${u?.especialidadePesq}. Escreva a secao "${p.data.secao}" como RASCUNHO em ${IDIOMA[p.data.idioma]}, cobrindo os itens exigidos pelo protocolo. Use SOMENTE os dados fornecidos, marque lacunas com [PREENCHER], NAO invente referencias, numeros ou resultados e nao inclua dados identificaveis de pacientes.`;
  try {
    const r = await ask({ system, prompt: `Projeto: ${scrub(pj.titulo, '')}\nObjetivo: ${scrub(pj.objetivo ?? '', '')}\nTexto atual:\n${scrub(p.data.texto ?? '', '')}`, sensivel: true });
    await audit(s, 'IA_ESCRITA', 'Projeto', pj.id, req, { provider: r.provider, secao: p.data.secao });
    return json({ provider: r.provider, rascunho: r.text });
  } catch (e) { return err((e as Error).message, 502); }
}
const save = z.object({ projetoId: z.string(), secao: z.enum(SECOES), texto: z.string().max(60000), protocoloId: z.string().optional() });
export async function PUT(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = save.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await db.projeto.findFirst({ where: { id: p.data.projetoId, membros: { some: { usuarioId: s.sub } } }, select: { id: true } }))) return err('Nao encontrado', 404);
  const m = await db.manuscrito.upsert({ where: { projetoId_secao: { projetoId: p.data.projetoId, secao: p.data.secao } },
    create: { ...p.data, autorId: s.sub }, update: { texto: p.data.texto, protocoloId: p.data.protocoloId, autorId: s.sub } });
  await audit(s, 'SALVAR_MANUSCRITO', 'Manuscrito', m.id, req);
  return json(m);
}
