// Contas do PhysioLab pela linha de comando (na VPS: physiolab-conta …). Senhas só aparecem no terminal.
import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
const db = new PrismaClient(), [cmd, mail, papel, ...nome] = process.argv.slice(2), email = (mail || '').toLowerCase();
const nova = () => randomBytes(15).toString('base64url'), PAPEIS = Object.values(Role) as string[];
(async () => {
  if (cmd === 'protocolos') {
    if (await db.protocolo.count()) return;
    const l = JSON.parse(readFileSync(join(__dirname, 'protocolos.json'), 'utf8')) as { id: string; n: string; org: string; tier: string; sc: string; sp: string[]; lv: string[] }[];
    await db.protocolo.createMany({ data: l.map((x) => ({ id: x.id, titulo: x.n, org: x.org, tier: x.tier, escopo: x.sc, especialidades: x.sp, niveis: x.lv })) });
    console.log('Protocolos carregados: ' + l.length);
  } else if (cmd === 'contar') console.log(await db.usuario.count());
  else if (cmd === 'listar') (await db.usuario.findMany({ orderBy: { createdAt: 'asc' } })).forEach((u) => console.log(`${u.email} | ${u.nome} | ${u.role} | ${u.ativo ? 'ativa' : 'inativa'}`));
  else if (cmd === 'criar' && /^\S+@\S+\.\S+$/.test(email) && PAPEIS.includes(papel) && nome.length) {
    const s = nova(); await db.usuario.create({ data: { email, nome: nome.join(' '), role: papel as Role, senhaHash: await bcrypt.hash(s, 12), trocarSenha: true } });
    console.log(`Conta: ${email}\nSenha: ${s}`);
  } else if (cmd === 'senha' && email) {
    const s = nova(); await db.usuario.update({ where: { email }, data: { senhaHash: await bcrypt.hash(s, 12), trocarSenha: true, tentativasFalhas: 0, bloqueadoAte: null } });
    console.log(`Conta: ${email}\nSenha: ${s}`);
  } else { console.error('Uso: physiolab-conta listar | criar EMAIL PAPEL NOME | senha EMAIL\nPapéis: ' + PAPEIS.join(', ')); process.exitCode = 2; }
})().catch((e) => { console.error('Erro: ' + (e.code === 'P2002' ? 'e-mail já cadastrado' : e.code === 'P2025' ? 'conta não encontrada' : e.message)); process.exitCode = 1; }).finally(() => db.$disconnect());
