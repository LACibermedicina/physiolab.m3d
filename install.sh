#!/usr/bin/env bash
# PhysioLab: instalador único. Revisa o servidor e a configuração, gera/corrige os arquivos
# necessários, sobe a pilha (PostgreSQL + API + portal/HTTPS) e verifica o resultado.
set -u -o pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1
ENVF=.env; LOG=install.log
CMD=install; DOMAIN=""; EMAIL=""; HTTP_PORT=""; HTTPS_PORT=""; YES=0; FORCE=0; PURGE=0; REL=0; ADMIN_PW=""

usage() { cat <<'EOF'
Uso: ./install.sh [comando] [opções]
Comandos:
  install    (padrão) verifica o servidor, configura, sobe e valida tudo
  check      somente diagnóstico do servidor e do .env (não altera nada)
  update     atualiza código (git pull, se houver), reconstrói e revalida
  status     mostra contêineres e saúde da aplicação
  test       testa integrações configuradas (IA, e-mail, vídeo)
  backup     gera dump compactado do banco em ./backups
  apk        gera o APK Android (usa APP_URL do .env; exige domínio com HTTPS); com --release gera APK assinado
  preview    visualizador local do portal (modo demonstração, sem Docker nem banco)
  uninstall  para os contêineres (dados preservados; use --purge para apagar o banco)
Opções: --domain exemplo.com  --email admin@exemplo.com  --http-port 8080  --yes  --force  --purge
Em --yes (sem perguntas) as chaves opcionais são lidas de variáveis de ambiente
(GEMINI_API_KEY, OPENAI_API_KEY, POLLINATIONS_API_KEY, ANTHROPIC_API_KEY, SMTP_*, AGORA_*).
EOF
}
while [ $# -gt 0 ]; do case "$1" in
  install|check|update|status|test|backup|uninstall|preview|apk) CMD=$1;;
  --domain) DOMAIN=${2:-}; shift;; --email) EMAIL=${2:-}; shift;; --http-port) HTTP_PORT=${2:-}; shift;;
  --yes|-y) YES=1;; --force) FORCE=1;; --purge) PURGE=1;; --release) REL=1;; -h|--help) usage; exit 0;;
  *) echo "Opção desconhecida: $1"; usage; exit 2;; esac; shift; done

if [ -t 1 ]; then G=$'\e[32m'; Y=$'\e[33m'; R=$'\e[31m'; B=$'\e[1m'; N=$'\e[0m'; else G=""; Y=""; R=""; B=""; N=""; fi
NOK=0; NWARN=0; NBAD=0
ok()   { echo "  ${G}✔${N} $*"; NOK=$((NOK+1)); }
warn() { echo "  ${Y}⚠${N} $*"; NWARN=$((NWARN+1)); }
bad()  { echo "  ${R}✖${N} $*"; NBAD=$((NBAD+1)); }
step() { echo; echo "${B}$*${N}"; }
log()  { echo "[$(date -u +%FT%TZ)] $*" >>"$LOG"; }
show_secret() { { echo "$*" >/dev/tty; } 2>/dev/null || echo "$*"; }   # não vai para o install.log
ask()  { local q=$1 v=$2 d=${3:-} a=""; if [ $YES -eq 1 ]; then [ -n "${!v:-}" ] || printf -v "$v" '%s' "$d"; return; fi
         read -rp "$q${d:+ [$d]}: " a || a=""; printf -v "$v" '%s' "${a:-$d}"; }
asks() { local q=$1 v=$2 a=""; if [ -n "${!v:-}" ] || [ $YES -eq 1 ]; then return; fi
         read -rsp "$q (Enter para pular): " a || a=""; echo; printf -v "$v" '%s' "$a"; }
envget() { grep -E "^$1=" "$ENVF" 2>/dev/null | tail -1 | cut -d= -f2-; }
setenv() { local t; t=$(mktemp); [ -f "$ENVF" ] && grep -v "^$1=" "$ENVF" >"$t"; printf '%s=%s\n' "$1" "$2" >>"$t"; cat "$t" >"$ENVF"; rm -f "$t"; chmod 600 "$ENVF"; }
port_busy() { (exec 3<>"/dev/tcp/127.0.0.1/$1") 2>/dev/null; }
stack_up() { [ -n "$(docker compose ps -q web 2>/dev/null)" ]; }
dc() { docker compose "$@"; }

# ---------------------------------------------------------------- 1. servidor
preflight() {
  step "1/5 Verificação do servidor"
  ok "Sistema: $(uname -srm)"
  if [ "${BASH_VERSINFO[0]}" -ge 4 ]; then ok "bash ${BASH_VERSION%%(*}"; else warn "bash ${BASH_VERSION}: recomendado 4 ou superior"; fi
  if command -v docker >/dev/null 2>&1; then ok "docker $(docker --version 2>/dev/null | awk '{print $3}' | tr -d ,)"
  else bad "docker não encontrado (https://docs.docker.com/engine/install/)"; fi
  if docker compose version >/dev/null 2>&1; then ok "docker compose $(docker compose version --short 2>/dev/null || echo v2)"
  else bad "Docker Compose v2 não encontrado"; fi
  if docker info >/dev/null 2>&1; then ok "daemon do Docker acessível"
  else bad "daemon do Docker inacessível (serviço parado ou sem permissão: sudo usermod -aG docker \$USER e novo login)"; fi
  for c in openssl curl; do if command -v $c >/dev/null 2>&1; then ok "$c"; else bad "$c não encontrado"; fi; done
  local mem free
  mem=$(awk '/MemTotal/{print int($2/1024)}' /proc/meminfo 2>/dev/null); mem=${mem:-0}
  if [ "$mem" -ge 1800 ]; then ok "RAM ${mem} MB"; elif [ "$mem" -eq 0 ]; then warn "RAM não detectada"; else warn "RAM ${mem} MB (recomendado ≥ 2 GB; a compilação da API pode falhar)"; fi
  free=$(df -Pm . 2>/dev/null | awk 'NR==2{print $4}'); free=${free:-0}
  if [ "$free" -ge 5000 ]; then ok "Disco livre ${free} MB"; else warn "Disco livre ${free} MB (recomendado ≥ 5 GB)"; fi
  local code; code=$(curl -s -o /dev/null -w '%{http_code}' -m 8 https://registry-1.docker.io/v2/ 2>/dev/null)
  if [ "${code:-000}" != "000" ]; then ok "acesso à internet (registro Docker)"; else warn "sem acesso ao registro Docker: imagens precisam estar em cache"; fi
  if command -v timedatectl >/dev/null 2>&1; then
    if [ "$(timedatectl show -p NTPSynchronized --value 2>/dev/null)" = "yes" ]; then ok "relógio sincronizado (NTP)"; else warn "relógio sem sincronização NTP (afeta tokens e certificados)"; fi
  fi
  if [ -n "$DOMAIN" ]; then
    local ip pub; ip=$(getent hosts "$DOMAIN" 2>/dev/null | awk '{print $1; exit}'); pub=$(curl -s -m 5 https://api.ipify.org 2>/dev/null)
    if [ -z "$ip" ]; then warn "DNS de $DOMAIN não resolve (aponte o domínio para este servidor)"
    elif [ -n "$pub" ] && [ "$ip" != "$pub" ]; then warn "DNS $DOMAIN → $ip, mas o IP público deste servidor é $pub"
    else ok "DNS $DOMAIN → $ip"; fi
  fi
  local ports="80 443"; [ -z "$DOMAIN" ] && [ -n "$HTTP_PORT" ] && ports="$HTTP_PORT"
  [ -f "$ENVF" ] && ports="$(envget HTTP_PORT) $(envget HTTPS_PORT)"
  for p in $ports; do [ -n "$p" ] || continue
    if port_busy "$p"; then
      if docker info >/dev/null 2>&1 && stack_up; then ok "porta $p em uso pelo próprio PhysioLab"; else warn "porta $p já está em uso por outro processo"; fi
    else ok "porta $p livre"; fi
  done
}

# -------------------------------------------------------------- 2. configuração
integrations() {
  local s="" k v
  for pair in GEMINI_API_KEY:Gemini AI_INTEGRATIONS_OPENAI_API_KEY:OpenAI POLLINATIONS_API_KEY:Pollinations ANTHROPIC_API_KEY:Claude; do
    k=${pair%%:*}; v=$(envget "$k")
    [ -z "$v" ] && [ "$k" = GEMINI_API_KEY ] && v=$(envget GOOGLE_API_KEY)
    [ -z "$v" ] && [ "$k" = AI_INTEGRATIONS_OPENAI_API_KEY ] && v=$(envget OPENAI_API_KEY)
    [ -n "$v" ] && s="${s:+$s → }${pair##*:}"
  done
  if [ -n "$s" ]; then ok "IA com failsafe (ordem): $s"; else warn "nenhuma chave de IA configurada (pré-preenchimento por IA desativado)"; fi
  local h u p; h=$(envget SMTP_HOST); u=$(envget SMTP_USER); p=$(envget SMTP_PASS)
  if [ -n "$h" ] && [ -n "$u" ] && [ -n "$p" ]; then ok "SMTP configurado ($h)"
  elif [ -n "$h$u$p" ]; then warn "SMTP incompleto (precisa de SMTP_HOST, SMTP_USER e SMTP_PASS)"
  else warn "SMTP não configurado (convites e recuperação por e-mail ficam desativados)"; fi
  local a=$(envget AGORA_APP_ID) c=$(envget AGORA_APP_CERTIFICATE)
  if [ -n "$a" ] && [ -n "$c" ]; then ok "Agora configurado (videochamada)"
  elif [ -n "$a$c" ]; then warn "Agora incompleto (precisa de AGORA_APP_ID e AGORA_APP_CERTIFICATE)"
  else warn "Agora não configurado (teleconsulta por vídeo desativada)"; fi
}
review_env() {  # $1 = fix | nofix
  local fix=${1:-nofix} v perm
  if [ ! -f "$ENVF" ]; then warn ".env não existe"; return 1; fi
  ok ".env encontrado"
  perm=$(stat -c %a "$ENVF" 2>/dev/null || stat -f %Lp "$ENVF" 2>/dev/null)
  if [ "$perm" != 600 ]; then if [ "$fix" = fix ]; then chmod 600 "$ENVF"; warn "permissão do .env corrigida para 600"; else warn "permissão do .env é $perm (deveria ser 600)"; fi; fi
  [ "$fix" = fix ] && cp "$ENVF" "$ENVF.bak.$(date +%s)"
  v=$(envget JWT_SECRET)
  if [ -z "$v" ] || echo "$v" | grep -Eiq 'troque|gere-com|change|example'; then
    if [ "$fix" = fix ]; then setenv JWT_SECRET "$(openssl rand -hex 48)"; warn "JWT_SECRET ausente ou de exemplo: novo segredo gerado (sessões antigas expiram)"; else bad "JWT_SECRET ausente ou de exemplo"; fi
  elif [ ${#v} -lt 64 ]; then warn "JWT_SECRET curto (${#v} caracteres; use ≥ 64)"; else ok "JWT_SECRET forte"; fi
  v=$(envget DB_PASS)
  if [ -z "$v" ] || echo "$v" | grep -Eiq 'troque|change|example'; then bad "DB_PASS ausente ou de exemplo (se o banco já existe, troque a senha também no PostgreSQL)"
  elif [ ${#v} -lt 24 ]; then warn "DB_PASS curta (${#v} caracteres)"; else ok "DB_PASS forte"; fi
  case "$(envget DATABASE_URL)" in *":$(envget DB_PASS)@db:"*) ok "DATABASE_URL consistente com DB_PASS";; *) bad "DATABASE_URL não corresponde a DB_PASS/serviço db";; esac
  local url sec; url=$(envget APP_URL); sec=$(envget COOKIE_SECURE)
  case "$url" in https://*) want=true;; http://*) want=false;; *) want=""; bad "APP_URL inválida: '$url'";; esac
  if [ -n "$want" ]; then
    if [ "$sec" = "$want" ]; then ok "APP_URL e COOKIE_SECURE coerentes"
    elif [ "$fix" = fix ]; then setenv COOKIE_SECURE "$want"; warn "COOKIE_SECURE ajustado para $want (conforme APP_URL)"; else bad "COOKIE_SECURE=$sec incoerente com APP_URL"; fi
  fi
  for k in HTTP_PORT HTTPS_PORT SITE_ADDRESS; do [ -n "$(envget $k)" ] || { if [ "$fix" = fix ]; then
      case $k in HTTP_PORT) setenv $k 80;; HTTPS_PORT) setenv $k 443;; SITE_ADDRESS) setenv $k :80;; esac; warn "$k ausente: valor padrão aplicado"; else bad "$k ausente no .env"; fi; }; done
  grep -q '\$' "$ENVF" 2>/dev/null && warn "há '\$' em algum valor do .env (pode ser interpretado pelo Compose)"
  integrations
}
gather() {
  step "2/5 Configuração"
  ask "Domínio público para HTTPS automático (vazio = só acesso local)" DOMAIN "$DOMAIN"
  ask "E-mail do administrador" EMAIL "$EMAIL"
  if [ -n "$EMAIL" ] && ! echo "$EMAIL" | grep -Eq '^[^@ ]+@[^@ ]+\.[^@ ]+$'; then bad "e-mail inválido: $EMAIL"; exit 1; fi
  if [ -n "$DOMAIN" ]; then HTTP_PORT=80; HTTPS_PORT=443
  else HTTPS_PORT=8443
    if [ -z "$HTTP_PORT" ]; then for p in 80 8080 8081 8888; do if ! port_busy $p; then HTTP_PORT=$p; break; fi; done; fi
    HTTP_PORT=${HTTP_PORT:-8080}
  fi
  if [ $YES -eq 0 ]; then
    read -rp "Configurar integrações opcionais agora (IA, e-mail, vídeo)? [s/N]: " a || a=""
    if [[ "$a" =~ ^[sSyY] ]]; then
      asks "Chave Gemini" GEMINI_API_KEY; asks "Chave OpenAI" OPENAI_API_KEY; asks "Chave Pollinations" POLLINATIONS_API_KEY; asks "Chave Anthropic (Claude)" ANTHROPIC_API_KEY
      ask "SMTP host (vazio = pular)" SMTP_HOST "${SMTP_HOST:-}"
      if [ -n "${SMTP_HOST:-}" ]; then ask "SMTP porta" SMTP_PORT "${SMTP_PORT:-465}"; ask "SMTP usuário" SMTP_USER "${SMTP_USER:-}"; asks "SMTP senha" SMTP_PASS; ask "Remetente (From)" MAIL_FROM "${MAIL_FROM:-${SMTP_USER:-}}"; fi
      ask "Agora App ID (vazio = pular)" AGORA_APP_ID "${AGORA_APP_ID:-}"; [ -n "${AGORA_APP_ID:-}" ] && asks "Agora App Certificate" AGORA_APP_CERTIFICATE
    fi
  fi
}
write_env() {
  local dbp jwt url sec; dbp=$(openssl rand -hex 24); jwt=$(openssl rand -hex 48)
  if [ -n "$DOMAIN" ]; then url="https://$DOMAIN"; sec=true; else url="http://localhost$([ "$HTTP_PORT" = 80 ] || echo ":$HTTP_PORT")"; sec=false; fi
  ( umask 077; cat >"$ENVF" <<ENVEOF
# Gerado por install.sh em $(date -u +%FT%TZ). Não versionar.
DB_PASS=$dbp
DATABASE_URL=postgresql://physio:$dbp@db:5432/physiolab
JWT_SECRET=$jwt
APP_URL=$url
COOKIE_SECURE=$sec
SITE_ADDRESS=${DOMAIN:-:80}
HTTP_PORT=$HTTP_PORT
HTTPS_PORT=$HTTPS_PORT
CORS_ORIGINS=${CORS_ORIGINS:-https://localhost,capacitor://localhost,http://localhost}
GEMINI_API_KEY=${GEMINI_API_KEY:-}
GEMINI_MODEL=${GEMINI_MODEL:-gemini-flash-latest}
OPENAI_API_KEY=${OPENAI_API_KEY:-}
OPENAI_MODEL=${OPENAI_MODEL:-gpt-4o-mini}
AI_INTEGRATIONS_OPENAI_BASE_URL=${AI_INTEGRATIONS_OPENAI_BASE_URL:-}
AI_INTEGRATIONS_OPENAI_API_KEY=${AI_INTEGRATIONS_OPENAI_API_KEY:-}
POLLINATIONS_API_KEY=${POLLINATIONS_API_KEY:-}
ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY:-}
CLAUDE_MODEL=${CLAUDE_MODEL:-claude-sonnet-4-6}
SMTP_HOST=${SMTP_HOST:-}
SMTP_PORT=${SMTP_PORT:-465}
SMTP_SECURE=${SMTP_SECURE:-true}
SMTP_USER=${SMTP_USER:-}
SMTP_PASS=${SMTP_PASS:-}
MAIL_FROM=${MAIL_FROM:-}
AGORA_APP_ID=${AGORA_APP_ID:-}
AGORA_APP_CERTIFICATE=${AGORA_APP_CERTIFICATE:-}
ENVEOF
  ); chmod 600 "$ENVF"; ok ".env gerado (permissão 600, segredos aleatórios)"
}
configure() {
  if [ -f "$ENVF" ]; then step "2/5 Configuração (revisão do .env existente)"; review_env fix
  else gather; write_env; review_env nofix; fi
  HTTP_PORT=$(envget HTTP_PORT); DOMAIN=$(envget SITE_ADDRESS); [ "$DOMAIN" = ":80" ] && DOMAIN=""
  if [ $NBAD -gt 0 ] && [ $FORCE -eq 0 ]; then echo; echo "Há erros na configuração (.env). Corrija-os e rode novamente, ou use --force."; exit 1; fi
}

# ------------------------------------------------------------- 3-5. subir e validar
wait_health() { local i; for i in $(seq 1 90); do dc exec -T api wget -qO- http://localhost:3000/api/health >/dev/null 2>&1 && return 0; sleep 2; done; return 1; }
build_start() {
  step "3/5 Construção e inicialização"
  log "docker compose up"
  if dc up -d --build >>"$LOG" 2>&1; then ok "contêineres iniciados"; else bad "falha ao construir/iniciar (últimas linhas de $LOG abaixo)"; tail -n 25 "$LOG"; exit 1; fi
  if wait_health; then ok "API saudável e conectada ao banco"; else bad "a API não ficou saudável em 3 min (docker compose logs api)"; dc logs --tail 40 api >>"$LOG" 2>&1; exit 1; fi
}
seed_admin() {
  step "4/5 Administrador"
  if [ -z "$EMAIL" ]; then warn "e-mail do administrador não informado: criação ignorada (use --email)"; return; fi
  local pw out; pw=$(openssl rand -base64 24 | tr -d '/+=\n' | cut -c1-16)
  out=$(dc exec -T -e ADMIN_EMAIL="$EMAIL" -e ADMIN_PASSWORD="$pw" api npx tsx prisma/seed.ts 2>&1)
  if echo "$out" | grep -q "Administrador criado"; then ok "administrador criado: $EMAIL"; ADMIN_PW=$pw
  elif echo "$out" | grep -qi "Ja existem"; then ok "já existem usuários: administrador existente preservado"
  else bad "não foi possível criar o administrador (veja $LOG)"; echo "$out" | tail -n 5 >>"$LOG"; fi
}
verify() {
  step "5/5 Verificação final"
  local base="http://localhost:$HTTP_PORT" c
  c=$(curl -s -o /dev/null -w '%{http_code}' -m 10 "$base/"); if [ "$c" = 200 ]; then ok "portal responde em $base/"; else bad "portal: HTTP $c em $base/"; fi
  c=$(curl -s -o /dev/null -w '%{http_code}' -m 10 "$base/api/health"); if [ "$c" = 200 ]; then ok "API acessível pelo proxy (/api/health)"; else bad "API via proxy: HTTP $c"; fi
  c=$(curl -s -o /dev/null -w '%{http_code}' -m 10 "$base/api/pacientes"); if [ "$c" = 401 ]; then ok "rotas protegidas exigem login (401)"; else warn "/api/pacientes respondeu HTTP $c (esperado 401)"; fi
  if [ -n "$DOMAIN" ]; then c=$(curl -sk -o /dev/null -w '%{http_code}' -m 25 "https://$DOMAIN/api/health")
    if [ "$c" = 200 ]; then ok "HTTPS ativo em https://$DOMAIN"; else warn "https://$DOMAIN ainda não respondeu (HTTP $c): o certificado pode levar minutos; confira DNS e portas 80/443"; fi; fi
}
summary() {
  echo; echo "${B}Resumo${N}: ${G}$NOK ok${N}, ${Y}$NWARN avisos${N}, ${R}$NBAD erros${N}"
  echo "  Portal : $(envget APP_URL)"
  echo "  Arquivos: .env (segredos, 600), Caddyfile, docker-compose.yml, portal/, api/, backups/"
  if [ -n "$ADMIN_PW" ]; then show_secret "  Administrador: $EMAIL · senha provisória (exibida uma única vez): $ADMIN_PW (troque no primeiro acesso)"; fi
  echo "  Próximos passos: agendar ./install.sh backup (cron), liberar apenas 80/443 no firewall, ./install.sh test para validar integrações."
  [ $NBAD -eq 0 ]
}

# --------------------------------------------------------------- comandos
code_of() { curl -s -o /dev/null -w '%{http_code}' -m 25 "$@"; }
cmd_test() {
  step "Teste das integrações (somente código HTTP; chaves nunca são exibidas)"
  [ -f "$ENVF" ] || { bad ".env não encontrado"; return 1; }
  local k c base
  k=$(envget GEMINI_API_KEY); [ -z "$k" ] && k=$(envget GOOGLE_API_KEY)
  if [ -n "$k" ]; then c=$(code_of -H "x-goog-api-key: $k" -H 'Content-Type: application/json' -d '{"contents":[{"parts":[{"text":"ping"}]}]}' "https://generativelanguage.googleapis.com/v1beta/models/$(envget GEMINI_MODEL | grep . || echo gemini-flash-latest):generateContent")
    [ "$c" = 200 ] && ok "Gemini respondeu" || bad "Gemini: HTTP $c (chave inválida, cota ou rede)"; else warn "Gemini: sem chave"; fi
  k=$(envget AI_INTEGRATIONS_OPENAI_API_KEY); [ -z "$k" ] && k=$(envget OPENAI_API_KEY); base=$(envget AI_INTEGRATIONS_OPENAI_BASE_URL); base=${base:-https://api.openai.com/v1}
  if [ -n "$k" ]; then case "$base" in *localhost*|*127.0.0.1*) warn "OpenAI: base local ($base) só funciona no ambiente que a provê";;
      *) c=$(code_of -H "Authorization: Bearer $k" "$base/models"); [ "$c" = 200 ] && ok "OpenAI respondeu" || bad "OpenAI: HTTP $c";; esac; else warn "OpenAI: sem chave"; fi
  k=$(envget POLLINATIONS_API_KEY)
  if [ -n "$k" ]; then c=$(code_of -H "Authorization: Bearer $k" -H 'Content-Type: application/json' -d '{"model":"openai","messages":[{"role":"user","content":"ping"}]}' https://text.pollinations.ai/openai)
    [ "$c" = 200 ] && ok "Pollinations respondeu (serviço público: não use com dados de pacientes)" || bad "Pollinations: HTTP $c"; else warn "Pollinations: sem chave"; fi
  k=$(envget ANTHROPIC_API_KEY)
  if [ -n "$k" ]; then c=$(code_of -H "x-api-key: $k" -H 'anthropic-version: 2023-06-01' -H 'content-type: application/json' -d "{\"model\":\"$(envget CLAUDE_MODEL | grep . || echo claude-sonnet-4-6)\",\"max_tokens\":8,\"messages\":[{\"role\":\"user\",\"content\":\"ping\"}]}" https://api.anthropic.com/v1/messages)
    [ "$c" = 200 ] && ok "Claude respondeu" || bad "Claude: HTTP $c"; else warn "Claude: sem chave"; fi
  if [ -n "$(envget SMTP_HOST)" ]; then
    if dc exec -T api node -e "require('nodemailer').createTransport({host:process.env.SMTP_HOST,port:+process.env.SMTP_PORT,secure:process.env.SMTP_SECURE!=='false',auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}}).verify().then(()=>process.exit(0),()=>process.exit(1))" >/dev/null 2>&1
    then ok "SMTP autenticou"; else bad "SMTP: falha de conexão ou autenticação"; fi; else warn "SMTP: não configurado"; fi
  if [ -n "$(envget AGORA_APP_ID)" ]; then
    if dc exec -T api node -e "const a=require('agora-token');a.RtcTokenBuilder.buildTokenWithUid(process.env.AGORA_APP_ID,process.env.AGORA_APP_CERTIFICATE,'teste',1,a.RtcRole.PUBLISHER,60,60)" >/dev/null 2>&1
    then ok "Agora: credenciais geram token válido"; else bad "Agora: não foi possível gerar token (ID/certificado inválidos?)"; fi; else warn "Agora: não configurado"; fi
  [ $NBAD -eq 0 ]
}
cmd_status() { step "Status"; dc ps; echo; HTTP_PORT=$(envget HTTP_PORT); local c; c=$(curl -s -o /dev/null -w '%{http_code}' -m 8 "http://localhost:${HTTP_PORT:-80}/api/health")
  [ "$c" = 200 ] && ok "API saudável" || bad "API: HTTP $c"; [ $NBAD -eq 0 ]; }
cmd_backup() { mkdir -p backups; local f="backups/physiolab-$(date +%F-%H%M).sql.gz"
  if dc exec -T db pg_dump -U physio physiolab | gzip >"$f" && [ -s "$f" ]; then chmod 600 "$f"; ok "backup criado: $f"; else rm -f "$f"; bad "falha no backup"; return 1; fi
  find backups -name '*.sql.gz' -mtime +30 -delete; }
cmd_uninstall() { step "Desinstalação"
  if [ $PURGE -eq 1 ]; then read -rp "Isto APAGA o banco de dados. Digite APAGAR para confirmar: " a; [ "$a" = APAGAR ] || { echo "Cancelado."; return 1; }; dc down -v; ok "contêineres e volumes removidos"
  else dc down; ok "contêineres parados (volumes preservados)"; fi; }
cmd_update() { step "Atualização"; if [ -d .git ]; then git pull --ff-only && ok "código atualizado" || warn "git pull falhou"; else warn "sem repositório git: reconstruindo com os arquivos atuais"; fi
  HTTP_PORT=$(envget HTTP_PORT); DOMAIN=$(envget SITE_ADDRESS); [ "$DOMAIN" = ":80" ] && DOMAIN=""; build_start; verify; summary; }

cmd_preview() { local p=${HTTP_PORT:-8080}; while port_busy "$p"; do p=$((p+1)); done
  step "Visualizador (modo demonstração: dados no navegador, sem Docker)"; ok "portal em http://localhost:$p  (Ctrl+C encerra)"
  if command -v python3 >/dev/null 2>&1; then exec python3 -m http.server "$p" --bind 127.0.0.1 --directory portal
  elif command -v php >/dev/null 2>&1; then exec php -S "127.0.0.1:$p" -t portal
  else bad "python3 ou php é necessário para o visualizador (ou abra visualizador/PhysioLab-visualizador.html no navegador)"; return 1; fi; }

cmd_apk() { local u; u=$(envget APP_URL)
  case "$u" in https://*) ;; *) bad "APP_URL ('$u') não é um endereço HTTPS público: o app Android precisa de servidor com domínio e HTTPS (rode ./install.sh --domain ...)"; return 1;; esac
  step "APK Android (servidor: $u)"; local a=(--server "$u"); [ $REL -eq 1 ] && a+=(--release); [ $YES -eq 1 ] && a+=(--yes)
  bash mobile/build-apk.sh "${a[@]}"; }

case $CMD in
  install) preflight; if [ $NBAD -gt 0 ] && [ $FORCE -eq 0 ]; then echo; echo "Corrija os itens ✖ ou use --force."; exit 1; fi
           configure; build_start; seed_admin; verify; summary;;
  check)   preflight; step "2/5 Configuração"; review_env nofix; echo; echo "Resumo: $NOK ok, $NWARN avisos, $NBAD erros"; [ $NBAD -eq 0 ];;
  update)  preflight; cmd_update;;
  preview) cmd_preview;;
  apk)     cmd_apk;;
  status)  cmd_status;; test) cmd_test;; backup) cmd_backup;; uninstall) cmd_uninstall;;
esac
