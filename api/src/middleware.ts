import { NextRequest, NextResponse } from 'next/server';
import { COOKIE, readSession } from '@/lib/jwt';
import { corsHeaders, parseOrigins } from '@/lib/cors';

const PUBLIC = ['/api/auth/login', '/api/health'];
const ORIGINS = parseOrigins(process.env.CORS_ORIGINS);
const done = (req: NextRequest, res: NextResponse) => { Object.entries(corsHeaders(req.headers.get('origin'), ORIGINS)).forEach(([k, v]) => res.headers.set(k, v)); return res; };

export async function middleware(req: NextRequest) {
  if (req.method === 'OPTIONS') return done(req, new NextResponse(null, { status: 204 }));
  const p = req.nextUrl.pathname;
  if (PUBLIC.includes(p) || p.startsWith('/api/consultor/') || p.startsWith('/api/teleconsulta/')) return done(req, NextResponse.next());
  const b = req.headers.get('authorization');
  if (!(await readSession(b?.startsWith('Bearer ') ? b.slice(7) : req.cookies.get(COOKIE)?.value)))
    return done(req, NextResponse.json({ erro: 'Nao autenticado' }, { status: 401 }));
  // Protecao CSRF adicional: mutacoes exigem JSON
  if (req.method !== 'GET' && !req.headers.get('content-type')?.includes('application/json'))
    return done(req, NextResponse.json({ erro: 'Content-Type invalido' }, { status: 415 }));
  return done(req, NextResponse.next());
}
export const config = { matcher: ['/api/:path*'] };
