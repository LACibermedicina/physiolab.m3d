export const ESPECIALIDADES = ['neuro', 'geri', 'resp', 'orto'];
type Manifesto = { id?: string; nome?: Record<string, string>; versao?: string; especialidades?: string[]; parametros?: { k: string; min: number; max: number; padrao: number }[];
  metricas?: { k: string; melhor: string }[]; adaptacao?: { se?: { k: string; op: string }; ent?: { k: string } }[] };
/** Regras do modulo de jogo (mesmas do portal e de tools/pack-modules.py). Retorna a lista de problemas; vazia = valido. */
export function validarModulo(m: Manifesto, html: string): string[] {
  const e: string[] = [];
  if (!/^[a-z0-9-]{3,40}$/.test(m.id ?? '')) e.push('id');
  if (!m.nome?.pt) e.push('nome.pt');
  if (!/^\d+\.\d+\.\d+$/.test(m.versao ?? '')) e.push('versao');
  if (!m.especialidades?.length || m.especialidades.some((x) => !ESPECIALIDADES.includes(x))) e.push('especialidades');
  const ps = m.parametros ?? [], ms = m.metricas ?? [];
  if (ps.some((p) => !p.k || !(p.min < p.max) || p.padrao < p.min || p.padrao > p.max)) e.push('parametros');
  if (!ms.length || ms.some((x) => !x.k || !['maior', 'menor'].includes(x.melhor))) e.push('metricas');
  const pk = new Set(ps.map((p) => p.k)), mk = new Set(ms.map((x) => x.k));
  (m.adaptacao ?? []).forEach((r) => { if (!r.se || !r.ent || !mk.has(r.se.k) || !pk.has(r.ent.k) || !['>=', '<=', '>', '<'].includes(r.se.op)) e.push('adaptacao'); });
  if (html.length < 50 || html.length > 1_500_000) e.push('html (tamanho)');
  else if (!html.includes('parent.postMessage') || !/type\s*:\s*['"]result['"]/.test(html)) e.push('SDK: o jogo deve enviar {type:"result",metrics} por postMessage');
  return e;
}
/** Mantem so as metricas declaradas no manifesto, como numeros finitos */
export function sanitizarMetricas(m: Manifesto, raw: Record<string, unknown>) {
  const o: Record<string, number> = {};
  (m.metricas ?? []).forEach((x) => { const v = Number(raw[x.k]); if (raw[x.k] !== undefined && Number.isFinite(v)) o[x.k] = v; });
  return o;
}
/** Parametros do tratamento: so os declarados, limitados ao intervalo do manifesto */
export function limitarParametros(m: Manifesto, raw: Record<string, number>) {
  const o: Record<string, number> = {};
  (m.parametros ?? []).forEach((p) => { const v = Number(raw[p.k]); o[p.k] = Number.isFinite(v) ? Math.min(p.max, Math.max(p.min, v)) : p.padrao; });
  return o;
}

export type Achado = { nivel: 'alto' | 'medio'; regra: string };
const REGRAS: [RegExp, Achado['nivel'], string][] = [
  [/\beval\s*\(/, 'alto', 'eval()'], [/\bFunction\s*\(/, 'alto', 'Function()'], [/document\.cookie/, 'alto', 'document.cookie'],
  [/\b(?:window\.)?(?:top|parent)\.(?!postMessage)\w+/, 'alto', 'acesso a janela pai/topo (alem de postMessage)'],
  [/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource|sendBeacon/, 'alto', 'tentativa de rede (bloqueada pelo sandbox)'],
  [/window\.open|\blocation\s*(?:\.|=)/, 'medio', 'navegacao ou abertura de janelas'], [/localStorage|sessionStorage|indexedDB/, 'medio', 'armazenamento (indisponivel no sandbox)'],
  [/https?:\/\//, 'medio', 'URL externa (bloqueada)'], [/importScripts|\bimport\s*\(/, 'medio', 'carregamento dinamico de codigo'],
  [/<iframe|<object|<embed/i, 'medio', 'conteudo embutido'], [/navigator\.(?:geolocation|mediaDevices)/, 'medio', 'sensores (indisponiveis)'],
];
/** Revisao estatica (apoio ao revisor; o isolamento real vem do sandbox + CSP) */
export const analisarRiscos = (html: string): Achado[] => REGRAS.filter(([r]) => r.test(html)).map(([, nivel, regra]) => ({ nivel, regra }));
