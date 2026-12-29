/** CORS por lista de origens permitidas (o app Android carrega de https://localhost e chama este servidor) */
export const parseOrigins = (v?: string) => (v || 'https://localhost,capacitor://localhost,http://localhost').split(',').map((x) => x.trim()).filter(Boolean);
export function corsHeaders(origin: string | null, allowed: string[]): Record<string, string> {
  if (!origin || !allowed.includes(origin)) return {};
  return { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Client',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS', 'Access-Control-Max-Age': '600' };
}
