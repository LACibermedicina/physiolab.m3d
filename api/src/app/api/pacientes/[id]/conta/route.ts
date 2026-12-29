import { randomBytes } from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '@/lib/db';
import { audit } from '@/lib/audit';
import { getSession } from '@/lib/auth';
import { bodyOf, err, isFisio, json, ownPatient } from '@/lib/api';

const schema = z.object({ tipo: z.enum(['PACIENTE', 'CUIDADOR']), email: z.string().email(), nome: z.string().min(2).max(120) });
/** Cria (ou vincula) a conta do paciente ou do cuidador a este cadastro. A conta so enxerga o paciente vinculado. */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  if (!isFisio(s)) return err('Sem permissao', 403);
  const p = schema.safeParse(await bodyOf(req)); if (!p.success) return err('Dados invalidos', 400);
  if (!(await ownPatient(s, params.id))) return err('Nao encontrado', 404);
  const email = p.data.email.toLowerCase();
  let u = await db.usuario.findUnique({ where: { email } }), senha: string | undefined;
  if (u && u.role !== p.data.tipo) return err('Este e-mail pertence a outro perfil', 409);
  if (!u) { senha = randomBytes(9).toString('base64url'); u = await db.usuario.create({ data: { nome: p.data.nome, email, role: p.data.tipo, senhaHash: await bcrypt.hash(senha, 12), trocarSenha: true } }); }
  try { await db.paciente.update({ where: { id: params.id }, data: p.data.tipo === 'PACIENTE' ? { usuarioId: u.id } : { cuidadorId: u.id } }); }
  catch { return err('Esta conta ja esta vinculada a outro paciente', 409); }
  await audit(s, 'VINCULAR_CONTA', 'Paciente', params.id, req, { tipo: p.data.tipo, nova: !!senha });
  return json({ usuarioId: u.id, senhaProvisoria: senha ?? null }, 201); // senha exibida uma unica vez
}
