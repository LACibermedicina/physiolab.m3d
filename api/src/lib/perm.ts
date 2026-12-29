export type Acao = 'paciente:criar' | 'clinico:escrever' | 'treino:escrever' | 'dieta:escrever' | 'profissional' | 'admin' | 'modulo:instalar';
/** Quem pode o que: medico = tudo; fisioterapeuta = treino e registro clinico; nutricionista = dieta. */
export const PERM: Record<string, Acao[]> = {
  MEDICO: ['paciente:criar', 'clinico:escrever', 'treino:escrever', 'dieta:escrever', 'profissional', 'modulo:instalar'],
  FISIOTERAPEUTA_GENERALISTA: ['paciente:criar', 'clinico:escrever', 'treino:escrever', 'profissional'],
  FISIOTERAPEUTA_ESPECIALISTA: ['paciente:criar', 'clinico:escrever', 'treino:escrever', 'profissional'],
  NUTRICIONISTA: ['dieta:escrever', 'profissional'],
  PACIENTE: [], CUIDADOR: [], GESTOR_CLINICA: ['admin', 'modulo:instalar'],
};
export const can = (role: string, a: Acao) => (PERM[role] ?? []).includes(a);
/** Escopo de pacientes: gestor ve todos; profissionais, os que acompanham ou em que estao na equipe; paciente e cuidador, so o vinculado a eles */
export function patientWhere(role: string, sub: string): Record<string, unknown> {
  if (role === 'GESTOR_CLINICA') return {};
  if (can(role, 'profissional')) return { OR: [{ fisioterapeutaId: sub }, { equipe: { some: { usuarioId: sub } } }] };
  if (role === 'PACIENTE') return { usuarioId: sub };
  if (role === 'CUIDADOR') return { cuidadorId: sub };
  return { id: '__nenhum__' };
}
