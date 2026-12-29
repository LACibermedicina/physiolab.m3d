export const TIERS = ['own', 'who', 'nat', 'int', 'com'] as const;
type P = { id: string; tier: string; especialidades: string[]; niveis: string[] };
/** Prioridade: protocolos do usuario > OMS > oficiais nacionais > internacionais da especialidade > comunidade.
 *  Sem filtro global: so os do usuario e os oficiais da especialidade/nivel; com filtro global: todos, na mesma ordem. */
export function rankProtocolos<T extends P>(lista: T[], perfil: { especialidade: string; nivel: string }, global: boolean) {
  const sp = (p: P) => p.especialidades.includes('*') || p.especialidades.includes(perfil.especialidade);
  return lista
    .filter((p) => global || p.tier === 'own' || (p.tier !== 'com' && sp(p) && p.niveis.includes(perfil.nivel)))
    .map((p) => ({ p, k: (5 - TIERS.indexOf(p.tier as (typeof TIERS)[number])) * 10 + (p.especialidades.includes(perfil.especialidade) ? 3 : 0) + (p.niveis.includes(perfil.nivel) ? 2 : 0) }))
    .sort((a, b) => b.k - a.k).map((x) => x.p);
}
