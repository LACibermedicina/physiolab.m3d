import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { limitarParametros } from '@/lib/modulo';
import { bodyOf, canClinical, err, isProf, json, ownPatient, patientScope } from '@/lib/api';

export async function GET() {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!canClinical(s)) return err('Sem permissao', 403);
  return json(await db.atribuicaoJogo.findMany({ where: { paciente: patientScope(s), ...(isProf(s) ? {} : { ativo: true }) }, orderBy: { createdAt: 'desc' }, take: 500 }));
}
const schema = z.object({ pacienteId: z.string(), jogoId: z.string(), parametros: z.record(z.number()).default({}), especialidade: z.string().max(20).optional() });
/** Um profissional ativa o jogo para um paciente que acompanha (fica registrado como solicitante) */
export async function POST(req: Request) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await ownPatient(s, p.data.pacienteId))) return err('Nao encontrado', 404);
  const mod = await db.moduloJogo.findFirst({ where: { id: p.data.jogoId, ativo: true, status: 'APROVADO' } }); if (!mod) return err('Jogo nao instalado ou ainda nao aprovado', 404);
  const a = await db.atribuicaoJogo.create({ data: { pacienteId: p.data.pacienteId, jogoId: mod.id, solicitanteId: s.sub, solicitanteNome: s.nome, especialidade: p.data.especialidade,
    parametros: limitarParametros(mod.manifesto as never, p.data.parametros) } });
  await audit(s, 'ATIVAR_JOGO', 'AtribuicaoJogo', a.id, req, { jogo: mod.id });
  return json(a, 201);
}
