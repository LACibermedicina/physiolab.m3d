#!/usr/bin/env bash
# Sobe o pacote contra um PostgreSQL vazio e confere login, permissões e sessão. Precisa de DATABASE_URL.
set -euo pipefail; cd "$(dirname "$0")/../pacote"; CK=$(mktemp)
export JWT_SECRET=teste-$(openssl rand -hex 24) PORT=3999 HOSTNAME=127.0.0.1 COOKIE_SECURE=false APP_URL=http://127.0.0.1:3999
(cd ferramentas; node node_modules/prisma/build/index.js migrate deploy --schema prisma/schema.prisma | tail -2)
(cd ferramentas; node node_modules/prisma/build/index.js migrate diff --from-url "$DATABASE_URL" --to-schema-datamodel prisma/schema.prisma --exit-code >/dev/null) && echo "ok: migrações = esquema"
cd api; node admin.cjs protocolos; SENHA=$(node admin.cjs criar medico@teste.local MEDICO Doutora Teste | sed -n 's/^Senha: //p')
node server.js & PID=$!; trap 'kill $PID' EXIT; B=http://127.0.0.1:3999/api; for _ in $(seq 30); do curl -fs $B/health && break; sleep 1; done; echo
esp(){ local n=$1 q=$2; shift 2; local c; c=$(curl -s -o resp.txt -w '%{http_code}' -b "$CK" -c "$CK" -H 'Content-Type: application/json' "$@"); [ "$c" = "$q" ] && echo "ok: $n ($c)" || { echo "FALHOU: $n ($c, esperado $q)"; head -c 300 resp.txt; exit 1; }; }
esp "sem login" 401 $B/pacientes; esp "senha errada" 401 -d '{"email":"medico@teste.local","senha":"x"}' $B/auth/login
esp "conta de demonstração não existe" 401 -d '{"email":"fisio@physiolab.app","senha":"fisio123"}' $B/auth/login
esp "login" 200 -d "{\"email\":\"medico@teste.local\",\"senha\":\"$SENHA\"}" $B/auth/login; esp "pacientes" 200 $B/pacientes; esp "protocolos" 200 "$B/protocolos?global=1"; esp "médico não lista contas" 403 $B/usuarios
esp "cria paciente" 201 -d '{"nome":"Paciente Teste","especialidade":"GERONTOLOGIA","consentimento":true}' $B/pacientes; ID=$(node -p 'JSON.parse(require("fs").readFileSync("resp.txt")).id')
esp "salva treino" 200 -X PUT -d '{"dados":{"id":"bal","freq":3,"series":3,"reps":10,"rpe":6,"exercicios":["bal","sts"]}}' $B/pacientes/$ID/treino
esp "registra treino" 200 -X PATCH -d '{"data":"2026-12-01","valor":{"concluidos":["bal"],"rpe":5}}' $B/pacientes/$ID/treino; esp "lê treino" 200 $B/pacientes/$ID/treino; grep -q concluidos resp.txt && echo "ok: registro gravado no banco"
esp "sair" 200 -X POST -d '{}' $B/auth/logout; esp "sessão encerrada" 401 $B/pacientes
rm -f ./resp.txt
