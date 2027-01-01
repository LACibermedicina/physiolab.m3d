import { randomBytes, randomUUID } from 'crypto';
import bcrypt from 'bcryptjs';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession, type Session } from '@/lib/auth';
import { bodyOf, json, patientScope } from '@/lib/api';
import { estado, executar, type Ator, type Doc, type Repo } from '@/lib/academia/nucleo.js';

const falha = (codigo: string, status: number) => json({ codigo, erro: codigo }, status);
const erroDe = (codigo: string, status: number) => Object.assign(new Error(codigo), { codigo, status });
const senhaNova = () => randomBytes(9).toString('base64url');
const doc = (r: { id: string; dados: unknown }) => ({ ...(r.dados as Record<string, unknown>), id: r.id }) as Doc;

/** Acesso ao banco. `lote`: na leitura do instrutor/administrador, busca cada tipo uma vez só. */
function repositorio(nivel: string, lote = false): Repo {
  const cache = new Map<string, Promise<{ id: string; dono: string | null; dados: unknown }[]>>();
  const todos = (tipo: string) => { const c = cache.get(tipo); if (c) return c; const p: Promise<{ id: string; dono: string | null; dados: unknown }[]> = db.academiaDoc.findMany({ where: { tipo } }); cache.set(tipo, p); return p; };
  return {
    id: () => randomUUID(), agora: () => new Date().toISOString(),
    async get(tipo, id) { const r = lote ? (await todos(tipo)).find((x) => x.id === id) : await db.academiaDoc.findUnique({ where: { tipo_id: { tipo, id } } }); return r ? doc(r) : null; },
    async lista(tipo, dono) { const l = lote ? (await todos(tipo)).filter((x) => dono === undefined || x.dono === dono) : await db.academiaDoc.findMany({ where: { tipo, ...(dono === undefined ? {} : { dono }) } }); return l.map(doc); },
    async grava(tipo, id, dono, d) { const { id: _id, ...resto } = d; const dados = resto as Prisma.InputJsonObject; await db.academiaDoc.upsert({ where: { tipo_id: { tipo, id } }, create: { tipo, id, dono, dados }, update: { dono, dados } }); },
    /** Conta nova nasce como PACIENTE: o menor privilegio no portal clinico. */
    async criaLogin({ nome, email }) {
      const u = await db.usuario.findUnique({ where: { email } });
      if (u) { if (!u.ativo || (nivel !== 'ADMIN' && u.role !== 'PACIENTE')) throw erroDe('existe', 409); return { id: u.id, senha: null }; }
      const senha = senhaNova(); const n = await db.usuario.create({ data: { nome, email, role: 'PACIENTE', senhaHash: await bcrypt.hash(senha, 12), trocarSenha: true } });
      return { id: n.id, senha };
    },
    /** Só redefine contas sem papel clinico, para a academia não abrir caminho ao prontuario. */
    async novaSenha(m) {
      const u = await db.usuario.findUnique({ where: { id: m.id } });
      if (!u || u.role !== 'PACIENTE') throw erroDe('sem_permissao', 403);
      const senha = senhaNova(); await db.usuario.update({ where: { id: u.id }, data: { senhaHash: await bcrypt.hash(senha, 12), trocarSenha: true, tentativasFalhas: 0, bloqueadoAte: null } });
      return senha;
    },
  };
}
/** Quem é a pessoa na academia. Sem administrador ainda, a primeira conta de medico ou gestor assume. */
async function atorDe(s: Session): Promise<Ator | null> {
  const u = await db.usuario.findUnique({ where: { id: s.sub } }); if (!u || !u.ativo) return null;
  const m = await db.academiaDoc.findUnique({ where: { tipo_id: { tipo: 'membro', id: u.id } } });
  if (m) { const d = m.dados as { nome: string; nivel: string; ativo: boolean }; if (d.ativo && u.trocarSenha) throw erroDe('trocar', 403); return d.ativo ? { id: u.id, nome: d.nome, nivel: d.nivel } : null; }
  if ((u.role === 'MEDICO' || u.role === 'GESTOR_CLINICA') && !(await db.academiaDoc.count({ where: { tipo: 'membro' } }))) {
    await db.academiaDoc.create({ data: { tipo: 'membro', id: u.id, dono: u.id, dados: { nome: u.nome, email: u.email, nivel: 'ADMIN', ativo: true, instrutorId: null } } });
    if (u.trocarSenha) throw erroDe('trocar', 403);
    return { id: u.id, nome: u.nome, nivel: 'ADMIN' };
  }
  return null;
}
const tratar = (e: unknown) => { const x = e as { codigo?: string; status?: number }; if (x.codigo && x.status) return falha(x.codigo, x.status); console.error(e); return falha('outra', 500); };

export async function GET() {
  const s = await getSession(); if (!s) return falha('401', 401);
  try { const a = await atorDe(s); if (!a) return falha('semacesso', 403); const r = await estado(a, repositorio(a.nivel, a.nivel !== 'ALUNO'));
    // o portal clinico so aparece para quem tem papel clinico ou ficha de paciente propria
    const clin = s.role !== 'PACIENTE' ? s.role !== 'CUIDADOR' || !!(await db.paciente.count({ where: patientScope(s) })) : !!(await db.paciente.count({ where: patientScope(s) }));
    return json({ ...r, eu: { ...(r.eu as object), clin } }); } catch (e) { return tratar(e); }
}
const corpo = z.object({ acao: z.string().max(40), dados: z.record(z.unknown()) });
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return falha('401', 401);
  if (Number(req.headers.get('content-length') || 0) > 200_000) return falha('dados', 413);
  const p = corpo.safeParse(await bodyOf(req)); if (!p.success) return falha('dados', 400);
  try {
    const a = await atorDe(s); if (!a) return falha('semacesso', 403);
    const r = await executar(p.data.acao, p.data.dados, a, repositorio(a.nivel));
    await audit(s, 'ACADEMIA_' + p.data.acao, 'Academia', typeof p.data.dados.uid === 'string' ? p.data.dados.uid : null, req);
    return json(r);
  } catch (e) { return tratar(e); }
}
