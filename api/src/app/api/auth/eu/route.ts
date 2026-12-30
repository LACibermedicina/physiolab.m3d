import { db } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { err, json } from '@/lib/api';
/** Quem esta com a sessao aberta: permite entrar uma vez e usar o app e o portal. */
export async function GET() {
  const s = await getSession(); if (!s) return err('Nao autenticado', 401);
  const u = await db.usuario.findUnique({ where: { id: s.sub } });
  if (!u || !u.ativo) return err('Nao autenticado', 401);
  return json({ nome: u.nome, email: u.email, role: u.role, trocarSenha: u.trocarSenha });
}
