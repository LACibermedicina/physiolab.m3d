const headers = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'Cache-Control', value: 'no-store' },
];
// PACOTE_VPS=1 (deploy sem Docker): gera .next/standalone, com só as dependências usadas
module.exports = { ...(process.env.PACOTE_VPS ? { output: 'standalone' } : {}), poweredByHeader: false, async headers() { return [{ source: '/:path*', headers }]; } };
