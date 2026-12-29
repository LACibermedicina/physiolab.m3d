import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { limitarParametros } from '@/lib/modulo';
import { bodyOf, err, isProf, json, patientScope } from '@/lib/api';

const schema = z.object({ parametros: z.record(z.number()).optional(), ativo: z.boolean().optional() });
/** O profissional ajusta os parametros do metodo ou pausa/retoma o jogo */
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isProf(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  const a = await db.atribuicaoJogo.findFirst({ where: { id: params.id, paciente: patientScope(s) } }); if (!a) return err('Nao encontrado', 404);
  const mod = await db.moduloJogo.findUnique({ where: { id: a.jogoId } });
  const r = await db.atribuicaoJogo.update({ where: { id: a.id }, data: { ...(p.data.ativo !== undefined ? { ativo: p.data.ativo } : {}), ...(p.data.parametros && mod ? { parametros: limitarParametros(mod.manifesto as never, p.data.parametros) } : {}) } });
  await audit(s, 'AJUSTAR_JOGO', 'AtribuicaoJogo', r.id, req, { campos: Object.keys(p.data) });
  return json(r);
}
