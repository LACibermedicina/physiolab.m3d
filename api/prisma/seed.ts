import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { readFileSync } from 'fs';
import { join } from 'path';
const db = new PrismaClient();
(async () => {
  const email = process.env.ADMIN_EMAIL?.toLowerCase(), pw = process.env.ADMIN_PASSWORD;
  if (!email || !pw) throw new Error('Defina ADMIN_EMAIL e ADMIN_PASSWORD');
  if ((await db.protocolo.count()) === 0) {
    const l = JSON.parse(readFileSync(join(__dirname, 'protocolos.json'), 'utf8')) as { id: string; n: string; org: string; tier: string; sc: string; sp: string[]; lv: string[] }[];
    await db.protocolo.createMany({ data: l.map((x) => ({ id: x.id, titulo: x.n, org: x.org, tier: x.tier, escopo: x.sc, especialidades: x.sp, niveis: x.lv })) });
    console.log('Protocolos da plataforma carregados: ' + l.length);
  }
  if ((await db.usuario.count()) > 0) { console.log('Ja existem usuarios; nada a fazer.'); return; }
  await db.usuario.create({ data: { nome: 'Administrador', email, senhaHash: await bcrypt.hash(pw, 12), role: Role.GESTOR_CLINICA, trocarSenha: true } });
  console.log('Administrador criado.');
})().catch((e) => { console.error(e); process.exit(1); }).finally(() => db.$disconnect());
