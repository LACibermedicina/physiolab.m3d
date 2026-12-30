#!/usr/bin/env bash
# Executa todos os testes (sem navegador). Requer Node 22+ para os testes de TypeScript (--experimental-strip-types).
cd "$(dirname "$0")/.." || exit 1; fail=0; python3 tools/bundle-single-file.py /tmp/_bundle_check.html >/dev/null 2>&1 || true
run() { echo "== $1"; shift; "$@" || fail=1; echo; }
run "jogos: lógica de cada módulo (execução automática)" node tests/games-logic.js
run "portal: telas e perfis (web)" node tests/run.js tests/views.test.js
run "portal: telas e perfis (aplicativo)" env APP_MODE=1 node tests/run.js tests/views.test.js
run "portal: jogos (fluxos do profissional e do paciente)" node tests/run.js tests/games.test.js
run "portal: jogos em modo servidor" node tests/run.js tests/games-server.test.js
run "portal: sincronização, atualização entre aparelhos e lembretes" node tests/run.js tests/sync.test.js
run "api: permissões, CORS e validação de módulos" node --experimental-strip-types tests/api-lib.test.ts
run "academia: montagem, progressão e níveis de acesso" node tests/academia.mjs
exit $fail
