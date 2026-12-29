import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { createHash } from 'crypto';
import { analisarRiscos, validarModulo } from '@/lib/modulo';
import { bodyOf, canClinical, canModulo, err, isProf, json, patientScope } from '@/lib/api';

/** Profissionais veem todos os modulos; paciente/cuidador, so os de jogos ativos para eles */
export async function GET() {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  const revisor = canModulo(s);
  let where = { ativo: true, ...(revisor ? {} : { status: 'APROVADO' }) } as Record<string, unknown>;
  if (!isProf(s) && !revisor) {
    if (!canClinical(s)) return err('Sem permissao', 403);
    const a = await db.atribuicaoJogo.findMany({ where: { ativo: true, paciente: patientScope(s) }, select: { jogoId: true } });
    where = { ativo: true, status: 'APROVADO', id: { in: a.map((x) => x.jogoId) } };
  }
  const l = await db.moduloJogo.findMany({ where, orderBy: { nome: 'asc' } });
  return json(l.map((x) => ({ id: x.id, versao: x.versao, manifesto: x.manifesto, html: x.html, status: x.status, hashSha256: x.hashSha256, achados: x.achados, instaladoPorId: x.instaladoPorId, instaladoPorNome: x.instaladoPorNome, revisadoPorId: x.revisadoPorId, revisadoPorNome: x.revisadoPorNome, notaRevisao: x.notaRevisao, createdAt: x.createdAt })));
}
const schema = z.object({ manifesto: z.object({ id: z.string(), nome: z.record(z.string()), versao: z.string(), especialidades: z.array(z.string()) }).passthrough(), html: z.string().max(1_500_000) });
/** Instala (ou atualiza) um modulo: manifesto + HTML unico. Roda isolado no cliente (sandbox, sem rede). */
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!canModulo(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const erros = validarModulo(p.data.manifesto as never, p.data.html); if (erros.length) return json({ erro: 'Modulo invalido', problemas: erros }, 422);
  const m = p.data.manifesto, hash = createHash('sha256').update(p.data.html).digest('hex'), achados = analisarRiscos(p.data.html);
  const antes = await db.moduloJogo.findUnique({ where: { id: m.id } }), igual = antes?.hashSha256 === hash;
  // Qualquer mudanca no codigo volta o modulo para revisao (a aprovacao vale para o hash revisado)
  const dados = { nome: m.nome.pt ?? m.id, versao: m.versao, manifesto: m as object, html: p.data.html, hashSha256: hash, achados: achados as object[], ativo: true };
  const r = await db.moduloJogo.upsert({ where: { id: m.id }, create: { id: m.id, ...dados, instaladoPorId: s.sub, instaladoPorNome: s.nome, status: 'PENDENTE' },
    update: igual ? dados : { ...dados, instaladoPorId: s.sub, instaladoPorNome: s.nome, status: 'PENDENTE', revisadoPorId: null, revisadoPorNome: null, revisadoEm: null, notaRevisao: null } });
  await audit(s, 'INSTALAR_MODULO', 'ModuloJogo', r.id, req, { versao: r.versao, bytes: p.data.html.length, hash, status: r.status, achadosAltos: achados.filter((a) => a.nivel === 'alto').length });
  return json({ id: r.id, versao: r.versao, status: r.status, achados }, 201);
}
