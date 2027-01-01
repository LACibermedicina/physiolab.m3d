#!/usr/bin/env bash
# Instala ou atualiza o PhysioLab na VPS a partir do pacote pronto em /opt/physiolab.m3d/novo (deploy/empacotar.sh). Rode como root:
#   bash /opt/physiolab.m3d/novo/deploy/vps-preparar.sh --dominio physiolab.m3d.pro
# Não compila nada na VPS, só mexe no que é do PhysioLab e volta à versão anterior se a nova não subir.
set -euo pipefail
[ "$(id -u)" -eq 0 ] || exec sudo -E bash "$0" "$@"
DOMINIO=physiolab.m3d.pro; while [ $# -gt 0 ]; do case "$1" in --dominio) DOMINIO=$2; shift 2;; *) echo "Opção desconhecida: $1"; exit 2;; esac; done
[[ $DOMINIO =~ ^[a-z0-9.-]+\.[a-z]+$ ]] || { echo "Domínio inválido"; exit 2; }
BASE=/opt/physiolab.m3d; NOVO=$BASE/novo; APP=$BASE/app; ANT=$BASE/app.anterior; ENVF=$BASE/physiolab.env; U=physiolab-m3d; BD=physiolab_m3d; SVC=physiolab-m3d
ok(){ echo "✔ $*"; }; av(){ echo "! $*"; }; erro(){ echo "✘ $*" >&2; }
[ -f $NOVO/api/server.js ] || { erro "pacote não encontrado em $NOVO"; exit 1; }
[ "$(df -Pm /opt | awk 'NR==2{print $4}')" -gt 900 ] || { erro "menos de 900 MB livres no disco"; exit 1; }
[ "$(node -p 'process.versions.node.split(".")[0]')" -ge 20 ] || { erro "Node 20+ necessário"; exit 1; }
id $U >/dev/null 2>&1 || useradd --system --home-dir $BASE --shell /usr/sbin/nologin $U
chown -R root:root $NOVO; chmod -R u=rwX,go=rX $NOVO; chmod 755 $BASE

# ---- banco e configuração (só na 1ª vez)
sql(){ sudo -u postgres psql -v ON_ERROR_STOP=1 -qAt "$@" </dev/null; }
if [ ! -f $ENVF ]; then
  [ -z "$(sql -c "select 1 from pg_database where datname='$BD'")" ] || { erro "o banco $BD já existe, mas $ENVF não: verifique à mão"; exit 1; }
  P=3060; while ss -ltnH | awk '{print $4}' | grep -qE "[:.]$P\$"; do P=$((P+1)); done
  S=$(openssl rand -hex 24); PGP=$(sql -c 'show port')
  [ -n "$(sql -c "select 1 from pg_roles where rolname='$BD'")" ] || sql -c "create role $BD login"
  sudo -u postgres psql -v ON_ERROR_STOP=1 -q <<<"alter role $BD password '$S';"
  sql -c "create database $BD owner $BD"; sql -c "revoke connect on database $BD from public"
  ( umask 077; printf '%s\n' "PORT=$P" HOSTNAME=127.0.0.1 "DATABASE_URL=postgresql://$BD:$S@127.0.0.1:$PGP/$BD" "JWT_SECRET=$(openssl rand -hex 48)" "APP_URL=https://$DOMINIO" COOKIE_SECURE=true "MAIL_FROM=PhysioLab <contato@m3d.pro>" "CORS_ORIGINS=https://localhost,capacitor://localhost,http://localhost" > $ENVF )
  ok "banco $BD criado, porta interna $P"
else
  mkdir -p -m 700 $BASE/backups; F=$BASE/backups/$(date +%Y%m%d-%H%M%S).sql.gz
  ( umask 077; sudo -u postgres pg_dump $BD | gzip > "$F" ); find /opt/physiolab.m3d/backups -name '*.sql.gz' -mtime +30 -delete; ok "cópia do banco feita antes de atualizar"
fi
PORTA=$(grep ^PORT= $ENVF | cut -d= -f2)
no_app(){ ( set -a; . <(grep -E '^DATABASE_URL=' $ENVF); set +a; cd "$1"; shift; exec setpriv --reuid $U --regid $U --clear-groups env HOME=/tmp "$@" ) </dev/null; }

# ---- tabelas, troca de versão e serviço
no_app $NOVO/ferramentas node node_modules/prisma/build/index.js migrate deploy --schema prisma/schema.prisma | tail -3
no_app $NOVO/api node admin.cjs protocolos
rm -rf /opt/physiolab.m3d/app.anterior; [ ! -d $APP ] || mv $APP $ANT; mv $NOVO $APP
sed "s#__DIR__#$BASE#g" $APP/deploy/physiolab.service > /etc/systemd/system/$SVC.service
systemctl daemon-reload; systemctl enable $SVC >/dev/null 2>&1; systemctl restart $SVC
saudavel(){ for _ in $(seq 30); do curl -fsS -m 4 "http://127.0.0.1:$PORTA/api/health" >/dev/null 2>&1 && return 0; sleep 2; done; return 1; }
if saudavel; then ok "API no ar em 127.0.0.1:$PORTA"; else
  erro "a API não subiu"; journalctl -u $SVC -n 15 --no-pager -o cat
  if [ -d $ANT ]; then mv $APP "$BASE/app.falhou.$(date +%s)"; mv $ANT $APP; systemctl restart $SVC; av "voltei para a versão anterior"; else systemctl disable --now $SVC >/dev/null 2>&1; fi; exit 1; fi

# ---- cópia diária do banco (30 dias), conferida ao gravar
cat > $BASE/backup.sh <<'FIM'
#!/usr/bin/env bash
set -euo pipefail; umask 077; D=/opt/physiolab.m3d/backups; mkdir -p -m 700 $D
[ "$(df -Pm /opt | awk 'NR==2{print $4}')" -gt 300 ] || { echo "disco quase cheio: cópia não feita" >&2; exit 1; }
F=$D/$(date +%Y%m%d-%H%M%S).sql.gz; cd /; sudo -u postgres pg_dump physiolab_m3d | gzip > "$F.parcial"
gzip -dc "$F.parcial" | tail -5 | grep -q 'database dump complete' || { echo "cópia incompleta" >&2; exit 1; }
mv "$F.parcial" "$F"; find /opt/physiolab.m3d/backups -name '*.sql.gz' -mtime +30 -delete; echo "cópia do banco: $(stat -c %s "$F") bytes"
FIM
chmod 700 $BASE/backup.sh
printf '[Unit]\nDescription=PhysioLab: copia do banco\n[Service]\nType=oneshot\nExecStart=%s/backup.sh\n' $BASE > /etc/systemd/system/$SVC-backup.service
printf '[Unit]\nDescription=PhysioLab: copia diaria do banco\n[Timer]\nOnCalendar=*-*-* 03:40:00\nRandomizedDelaySec=10m\nPersistent=true\n[Install]\nWantedBy=timers.target\n' > /etc/systemd/system/$SVC-backup.timer
systemctl daemon-reload; systemctl enable --now $SVC-backup.timer >/dev/null 2>&1
if systemctl start $SVC-backup.service; then ok "cópia diária do banco ligada e testada"; else av "a cópia diária falhou: journalctl -u $SVC-backup"; fi

# ---- comando de contas e 1º acesso
cat > /usr/local/bin/physiolab-conta <<FIM
#!/usr/bin/env bash
# Contas do PhysioLab: physiolab-conta listar | criar EMAIL PAPEL NOME | senha EMAIL
[ "\$(id -u)" -eq 0 ] || exec sudo "\$0" "\$@"
set -a; . <(grep -E '^DATABASE_URL=' $ENVF); set +a; cd $APP/api
exec setpriv --reuid $U --regid $U --clear-groups env HOME=/tmp node admin.cjs "\$@"
FIM
chmod 755 /usr/local/bin/physiolab-conta
if [ "$(physiolab-conta contar </dev/null)" = 0 ]; then
  M=$( { grep -E '^ADMIN_EMAILS=' /etc/m3d/comum.env 2>/dev/null || true; } | tail -1 | cut -d= -f2- | tr -d "\"' " | tr ',;' '\n\n' | head -1); case "$M" in *@*.*) ;; *) M=root@m3d.pro;; esac
  ( umask 077; { echo "https://$DOMINIO/portal/"; physiolab-conta criar "$M" MEDICO Administrador </dev/null; } > /root/physiolab-acesso.txt )
  ok "primeira conta criada: dados em /root/physiolab-acesso.txt (só root lê)"
fi

# ---- nginx: guarda tudo antes, testa, e desfaz se o nginx recusar
SA=/etc/nginx/sites-available; SE=/etc/nginx/sites-enabled; CONF=$SA/$DOMINIO.conf; LINK=$SE/$DOMINIO.conf; CERT=/etc/letsencrypt/live/$DOMINIO
G=$BASE/nginx-anterior/$(date +%Y%m%d-%H%M%S); mkdir -p "$G"; [ ! -f "$CONF" ] || cp "$CONF" "$G/atual.conf"
site(){ cat <<FIM
    root $APP/app;
    index index.html;
    server_tokens off;
    client_max_body_size 12m;
    gzip on; gzip_proxied any; gzip_types text/css text/javascript application/javascript application/json image/svg+xml application/manifest+json;
    location /.well-known/acme-challenge/ { root /var/www/html; }
    location = /portal { return 301 /portal/; }
    location /portal/ { alias $APP/portal/; include $BASE/cabecalhos.conf; }
    location = /academia { return 301 /; }
    location /academia/ { return 301 /; }
    location = /ilha { return 301 /ilha/; }
    location /ilha/ { alias $APP/ilha/; include $BASE/cabecalhos.conf; }
    location = /api/auth/login { limit_req zone=physiolab_login burst=8 nodelay; limit_req_status 429; include $BASE/proxy.conf; }
    location /api/ { include $BASE/proxy.conf; }
    location / { include $BASE/cabecalhos.conf; add_header Content-Security-Policy "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; base-uri 'none'; frame-ancestors 'self'" always; }
FIM
}
cat > $BASE/cabecalhos.conf <<'FIM'
add_header Cache-Control "no-cache" always;
add_header X-Content-Type-Options nosniff always;
add_header X-Frame-Options SAMEORIGIN always;
add_header Referrer-Policy no-referrer always;
add_header Strict-Transport-Security "max-age=31536000" always;
FIM
cat > $BASE/proxy.conf <<FIM
proxy_pass http://127.0.0.1:$PORTA;
proxy_http_version 1.1;
proxy_set_header Host \$host;
proxy_set_header X-Real-IP \$remote_addr;
proxy_set_header X-Forwarded-For \$remote_addr;
proxy_set_header X-Forwarded-Proto \$scheme;
proxy_read_timeout 120s;
FIM
# outro site ativo que atenda este mesmo domínio será desativado (o original continua em sites-available); se atender mais domínios, para aqui
OUTROS=(); for f in "$SE"/*; do [ -e "$f" ] || continue; [ "$(readlink -f "$f")" != "$CONF" ] || continue
  if grep -E '^\s*server_name' "$f" | tr -s ' ;' '\n\n' | grep -qx "$DOMINIO"; then
    if grep -E '^\s*server_name' "$f" | tr -s ' ;' '\n\n' | grep '\.' | grep -qvx "$DOMINIO"; then erro "$f atende $DOMINIO e outros domínios: ajuste à mão"; exit 1; fi
    OUTROS+=("$(basename "$f")"); fi; done
{ echo "# PhysioLab: gerado por deploy/vps-preparar.sh (regravado a cada atualização)"; echo "limit_req_zone \$binary_remote_addr zone=physiolab_login:1m rate=12r/m;"
  if [ -f "$CERT/fullchain.pem" ]; then
    echo "server { listen 80; listen [::]:80; server_name $DOMINIO; location /.well-known/acme-challenge/ { root /var/www/html; } location / { return 301 https://\$host\$request_uri; } }"
    echo "server { listen 443 ssl; listen [::]:443 ssl; server_name $DOMINIO;"; echo "    ssl_certificate $CERT/fullchain.pem; ssl_certificate_key $CERT/privkey.pem;"
    [ ! -f /etc/letsencrypt/options-ssl-nginx.conf ] || echo "    include /etc/letsencrypt/options-ssl-nginx.conf;"
  else echo "server { listen 80; listen [::]:80; server_name $DOMINIO;"; fi
  site; echo "}"; } > "$CONF"
for n in "${OUTROS[@]}"; do mv "$SE/$n" "$G/$n"; done
ln -sfn "$CONF" "$LINK"
if nginx -t >"$G/teste.txt" 2>&1; then systemctl reload nginx; ok "nginx: $DOMINIO -> PhysioLab ${OUTROS[*]:+(desativado: ${OUTROS[*]})}"; else
  tail -4 "$G/teste.txt"; mv "$LINK" "$G/recusado.link"
  for n in "${OUTROS[@]}"; do mv "$G/$n" "$SE/$n"; done
  if [ -f "$G/atual.conf" ]; then cp "$G/atual.conf" "$CONF"; ln -sfn "$CONF" "$LINK"; fi
  erro "nginx recusou a configuração: desfiz a mudança"; exit 1; fi
if [ ! -f "$CERT/fullchain.pem" ]; then av "sem certificado: certbot certonly --webroot -w /var/www/html -d $DOMINIO, e rode de novo"; else ok "certificado: $(openssl x509 -enddate -noout -in "$CERT/fullchain.pem" | cut -d= -f2)"; fi
sleep 2; curl -fsS -m 15 "https://$DOMINIO/api/health" >/dev/null && ok "https://$DOMINIO no ar (versão $(cat $APP/VERSAO))"
