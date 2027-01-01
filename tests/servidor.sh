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
# ---- Academia
troca(){ esp "troca a senha provisória" 200 -d "{\"atual\":\"$1\",\"nova\":\"nova-$1\"}" $B/auth/senha; }
A=$B/academia; CKA=$CK; CKB=$(mktemp); esp "academia sem login" 401 $A
esp "login" 200 -d "{\"email\":\"medico@teste.local\",\"senha\":\"$SENHA\"}" $B/auth/login; esp "senha provisória não abre o app" 403 $A; grep -q trocar resp.txt; troca "$SENHA"; esp "1ª conta vira administradora" 200 $A; grep -q '"nivel":"ADMIN"' resp.txt
nova(){ esp "cria $2" 200 -d "{\"acao\":\"membro.criar\",\"dados\":{\"nome\":\"$2\",\"email\":\"$1\",\"nivel\":\"$3\",\"instrutorId\":$4}}" $A; UID_=$(node -p 'JSON.parse(require("fs").readFileSync("resp.txt")).uid'); PW=$(node -p 'JSON.parse(require("fs").readFileSync("resp.txt")).senha'); }
nova inst@teste.local Instrutora INSTRUTOR null; INS=$UID_; PWI=$PW; nova aluno@teste.local Aluna ALUNO "\"$INS\""; AL=$UID_; PWA=$PW; nova outro@teste.local Outro ALUNO null; OU=$UID_
esp "médico não reseta senha pela academia de conta clínica" 403 -d "{\"acao\":\"membro.senha\",\"dados\":{\"uid\":\"$(node -p 'JSON.parse(Buffer.from(require("fs").readFileSync(process.argv[1],"utf8").split("\n").filter(l=>/eyJ/.test(l))[0].split("\t").pop().split(".")[1],"base64url")).sub' "$CK")\"}}" $A
CK=$CKB; esp "instrutora entra" 200 -d "{\"email\":\"inst@teste.local\",\"senha\":\"$PWI\"}" $B/auth/login; troca "$PWI"; esp "instrutora sem acesso clínico" 200 $B/pacientes; [ "$(cat resp.txt)" = "[]" ]; esp "instrutora vê os seus" 200 $A; grep -q "$AL" resp.txt; ! grep -q "$OU" resp.txt && echo "ok: não vê aluno de outro"
esp "não mexe em aluno de outro" 404 -d "{\"acao\":\"com.criar\",\"dados\":{\"uid\":\"$OU\",\"texto\":\"x\"}}" $A
esp "publica treino" 200 -d "{\"acao\":\"plano.publicar\",\"dados\":{\"uid\":\"$AL\",\"plano\":{\"sessoes\":[{\"itens\":[{\"ex\":\"squat\",\"s\":2,\"r\":[10,12],\"d\":60,\"e\":6,\"kg\":null}]}]}}}" $A; esp "não altera permissões" 403 -d '{"acao":"perm.salvar","dados":{"nivel":"ALUNO","rec":"evol.ver","valor":false}}' $A
CK=$(mktemp); esp "aluna entra" 200 -d "{\"email\":\"aluno@teste.local\",\"senha\":\"$PWA\"}" $B/auth/login; troca "$PWA"; esp "aluna registra treino" 200 -d '{"acao":"reg.criar","dados":{"reg":{"data":"2026-12-01","sessao":"A","min":30,"itens":[{"ex":"squat","series":[{"kg":null,"r":12}],"rpe":6,"dor":0}]}}}' $A
esp "aluna registra diário" 200 -d '{"acao":"dia.salvar","dados":{"data":"2026-12-01","campos":{"agua":4,"eva":2}}}' $A; esp "aluna registra jogo" 200 -d '{"acao":"jogo.criar","dados":{"g":"memoria-visual","data":"2026-12-01","m":{"acerto":90}}}' $A
esp "login único: quem sou eu" 200 $B/auth/eu; grep -q 'aluno@teste.local' resp.txt; esp "aluna vê só a si" 200 $A; grep -q '"agua":4' resp.txt; grep -q '"clin":false' resp.txt && echo "ok: sem ficha clínica, sem portal"; grep -q '"rpe":6' resp.txt; ! grep -q "$OU" resp.txt; ! grep -q 'inst@teste.local' resp.txt && echo "ok: aluna não vê cadastros"; esp "aluna não publica" 403 -d "{\"acao\":\"plano.publicar\",\"dados\":{\"uid\":\"$AL\",\"plano\":{}}}" $A
rm -f ./resp.txt
