#!/usr/bin/env bash
# Monta ./pacote (API compilada + telas) para a VPS. Roda no GitHub Actions ou em qualquer máquina com Node 22: a VPS não compila nada.
set -euo pipefail; cd "$(dirname "$0")/.."; RAIZ=$PWD; rm -rf ./pacote; mkdir -p pacote/ferramentas
cmp app/nucleo.js api/src/lib/academia/nucleo.js || { echo 'app/nucleo.js e api/src/lib/academia/nucleo.js precisam ser iguais'; exit 1; }
cd api; npm ci --no-audit --no-fund; npx prisma generate; npx tsc --noEmit -p .; PACOTE_VPS=1 npm run build
cp -r .next/standalone "$RAIZ/pacote/api"; [ ! -d .next/static ] || cp -r .next/static "$RAIZ/pacote/api/.next/static"
find "$RAIZ/pacote/api" -maxdepth 1 -name ".env*" -delete
cp ../deploy/admin.ts prisma/_admin.ts; npx esbuild prisma/_admin.ts --bundle --platform=node --external:@prisma/client --outfile="$RAIZ/pacote/api/admin.cjs" --log-level=warning; rm ./prisma/_admin.ts
cp prisma/protocolos.json "$RAIZ/pacote/api/"
V=$(node -p "require('prisma/package.json').version"); cd "$RAIZ/pacote/ferramentas"
printf '{"private":true,"dependencies":{"prisma":"%s"}}\n' "$V" > package.json; npm install --no-audit --no-fund --loglevel=error
cp -r "$RAIZ/api/prisma" ./prisma
cd "$RAIZ"; cp -r app ilha portal deploy pacote/
# na internet o portal usa o servidor: sem contas de demonstração
echo "window.PHYSIOLAB={apiBase:'/api',mode:'servidor',server:'',app:false,demo:false};" > pacote/portal/js/config.js
git rev-parse --short HEAD > pacote/VERSAO 2>/dev/null || echo local > pacote/VERSAO
du -sh pacote
