import { cookies, headers } from 'next/headers';
import { COOKIE, readSession } from './jwt';
export { COOKIE, cookieOpts, signSession, readSession } from './jwt';
export type { Session } from './jwt';
/** Sessao por cookie (web) ou por Authorization: Bearer (aplicativo Android) */
export const getSession = () => {
  const b = headers().get('authorization');
  return readSession(b?.startsWith('Bearer ') ? b.slice(7) : cookies().get(COOKIE)?.value);
};
