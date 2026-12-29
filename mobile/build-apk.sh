#!/usr/bin/env bash
# PhysioLab: gera o APK Android (Capacitor). O app carrega o portal embutido e fala com o MESMO servidor da versão web.
# Requisitos: Node 18+, Java 17 (JDK), Android SDK (ANDROID_HOME) e internet para baixar dependências.
set -u -o pipefail
cd "$(dirname "${BASH_SOURCE[0]}")" || exit 1
SERVER=""; RELEASE=0; PREP=0; CHECK=0; YES=0; HTTP_OK=0
usage() { cat <<'EOF'
Uso: ./build-apk.sh --server https://seu-dominio.com [opções]
  --server URL     endereço HTTPS do servidor PhysioLab (obrigatório, exceto com --check)
  --release        gera APK assinado (usa PHYSIOLAB_KEYSTORE / PHYSIOLAB_KS_PASS; cria o keystore se não existir)
  --prepare-only   apenas monta a pasta www/ (sem Android), útil para conferir a configuração
  --check          só verifica os requisitos da máquina
  --allow-http     permite servidor HTTP (apenas testes; o Android bloqueia tráfego sem HTTPS em produção)
  --yes            sem perguntas
Saída: mobile/dist/PhysioLab-debug.apk (ou PhysioLab-release.apk)
EOF
}
while [ $# -gt 0 ]; do case "$1" in
  --server) SERVER=${2:-}; shift;; --release) RELEASE=1;; --prepare-only) PREP=1;; --check) CHECK=1;; --allow-http) HTTP_OK=1;; --yes|-y) YES=1;;
  -h|--help) usage; exit 0;; *) echo "Opção desconhecida: $1"; usage; exit 2;; esac; shift; done
if [ -t 1 ]; then G=$'\e[32m'; Y=$'\e[33m'; R=$'\e[31m'; N=$'\e[0m'; else G=""; Y=""; R=""; N=""; fi
BAD=0; ok() { echo "  ${G}✔${N} $*"; }; warn() { echo "  ${Y}⚠${N} $*"; }; bad() { echo "  ${R}✖${N} $*"; BAD=$((BAD+1)); }

requirements() {
  echo "Requisitos"
  if command -v node >/dev/null 2>&1 && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 18 ]; then ok "node $(node -v)"; else bad "Node 18+ não encontrado"; fi
  command -v npm >/dev/null 2>&1 && ok "npm" || bad "npm não encontrado"
  local jv; jv=$(javac -version 2>&1 | awk '{print $2}' | cut -d. -f1)
  if [ -n "$jv" ] && [ "$jv" -ge 17 ] 2>/dev/null; then ok "JDK $jv (javac)"; else bad "JDK 17+ não encontrado (precisa do javac, não só do java)"; fi
  local sdk=${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}
  if [ -n "$sdk" ] && [ -d "$sdk/platforms" ] && [ -d "$sdk/build-tools" ]; then ok "Android SDK em $sdk"
  else bad "Android SDK não encontrado: defina ANDROID_HOME (instale o Android Studio ou 'cmdline-tools' com platform-tools, platforms;android-34 e build-tools;34.0.0)"; fi
  local c; c=$(curl -s -o /dev/null -w '%{http_code}' -m 6 https://registry.npmjs.org/ 2>/dev/null); [ "${c:-000}" != 000 ] && ok "acesso ao npm" || warn "sem acesso ao npm (necessário para instalar o Capacitor)"
}
prepare() {
  case "$SERVER" in https://*) ;; http://*) [ $HTTP_OK -eq 1 ] || { bad "servidor precisa ser HTTPS (use --allow-http só para testes)"; return 1; };; *) bad "informe --server https://seu-dominio"; return 1;; esac
  echo "Montando www/ a partir de ../portal"
  rm -rf www && mkdir -p www && cp -r ../portal/. www/ && rm -f www/sw.js www/js/pwa.js && sed -i '/pwa.js/d;/manifest.webmanifest/d' www/index.html
  printf "window.PHYSIOLAB={apiBase:'/api',mode:'server',server:'%s',app:true,demo:false};\n" "${SERVER%/}" > www/js/config.js
  ok "www/ pronto (servidor: ${SERVER%/}; contas de demonstração desativadas)"
}
build() {
  echo "Compilando"
  npm install --no-audit --no-fund || { bad "npm install falhou"; return 1; }
  [ -d android ] || npx cap add android || { bad "cap add android falhou"; return 1; }
  npx @capacitor/assets generate --android --assetPath resources >/dev/null 2>&1 || warn "ícones do app não gerados (usando o ícone padrão)"
  npx cap sync android || { bad "cap sync falhou"; return 1; }
  local mf=android/app/src/main/AndroidManifest.xml; grep -q POST_NOTIFICATIONS "$mf" || sed -i 's#<uses-permission android:name="android.permission.INTERNET" />#&\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />#' "$mf"
  mkdir -p dist
  if [ $RELEASE -eq 0 ]; then
    (cd android && ./gradlew assembleDebug) || { bad "gradle assembleDebug falhou"; return 1; }
    cp android/app/build/outputs/apk/debug/app-debug.apk dist/PhysioLab-debug.apk && ok "dist/PhysioLab-debug.apk (instalável; assinatura de depuração)"
  else
    local ks=${PHYSIOLAB_KEYSTORE:-physiolab.keystore} pw=${PHYSIOLAB_KS_PASS:-}
    [ -n "$pw" ] || { if [ $YES -eq 1 ]; then bad "defina PHYSIOLAB_KS_PASS"; return 1; fi; read -rsp "Senha do keystore: " pw; echo; }
    [ -f "$ks" ] || { keytool -genkeypair -keystore "$ks" -alias physiolab -keyalg RSA -keysize 2048 -validity 10000 -storepass "$pw" -keypass "$pw" -dname "CN=PhysioLab, O=m3d.pro" || { bad "keytool falhou"; return 1; }; warn "keystore novo criado em $ks: GUARDE-O e a senha; sem eles não há como publicar atualizações"; }
    (cd android && ./gradlew assembleRelease) || { bad "gradle assembleRelease falhou"; return 1; }
    local sdk=${ANDROID_HOME:-$ANDROID_SDK_ROOT} bt apk
    bt=$(ls -d "$sdk"/build-tools/* | sort -V | tail -1); apk=$(ls android/app/build/outputs/apk/release/*.apk | head -1)
    "$bt/apksigner" sign --ks "$ks" --ks-pass "pass:$pw" --out dist/PhysioLab-release.apk "$apk" && ok "dist/PhysioLab-release.apk (assinado)" || { bad "apksigner falhou"; return 1; }
  fi
}
if [ $CHECK -eq 1 ]; then requirements; [ $BAD -eq 0 ]; exit $?; fi
if [ $PREP -eq 1 ]; then prepare; exit $?; fi
requirements; [ $BAD -eq 0 ] || { echo; echo "Corrija os itens ✖ ou use o GitHub Actions (.github/workflows/android-apk.yml), que já traz as ferramentas."; exit 1; }
prepare && build; r=$?; echo; [ $BAD -eq 0 ] && echo "Pronto. Instale no celular: adb install dist/PhysioLab-*.apk (ou envie o arquivo e permita 'fontes desconhecidas')."; exit $r
