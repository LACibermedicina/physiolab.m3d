import { NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import type { Session } from './jwt';
import { db } from './db';
import { can, patientWhere } from './perm';

export const json = (d: unknown, status = 200) => NextResponse.json(d, { status });
export const err = (erro: string, status: number) => json({ erro }, status);
/** Medico e fisioterapeuta: registro clinico, treino, exames, casos */
export const isFisio = (s: Session) => can(s.role, 'clinico:escrever');
/** Qualquer profissional de saude (inclui nutricionista) */
export const isProf = (s: Session) => can(s.role, 'profissional');
/** Dieta: nutricionista e medico */
export const canDieta = (s: Session) => can(s.role, 'dieta:escrever');
/** Instalar modulos (jogos) e gerir tickets: medico e gestor */
export const canModulo = (s: Session) => can(s.role, 'modulo:instalar');
export const isGestor = (s: Session) => s.role === 'GESTOR_CLINICA';
export const patientScope = (s: Session) => patientWhere(s.role, s.sub) as Prisma.PacienteWhereInput;
export const bodyOf = (req: Request) => req.json().catch(() => null);
export const ownPatient = (s: Session, id: string) => db.paciente.findFirst({ where: { id, ...patientScope(s) } });
export const canClinical = (s: Session) => !isGestor(s); // minimizacao: gestor nao ve dados clinicos detalhados
