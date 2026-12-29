# PhysioLab para Android

O app empacota o portal (HTML/JS) com Capacitor e fala com **o mesmo servidor** da versão web (mesmos usuários, pacientes, treinos, dietas e registros).

## Interface por perfil
Quem entra vê só o que serve ao seu papel (a versão web completa continua no navegador):
| Perfil | Abas do app |
|---|---|
| Paciente / cuidador | Início · Meu plano (treino, cardápio, diário, videochamada) · Núcleo (só a visão do paciente) |
| Fisioterapeuta | Início · Pacientes · Treino · Núcleo (visão da fisioterapia) |
| Nutricionista | Início · Pacientes · Dieta · Núcleo (nutrição renal, nutrologia, cozinha) |
| Médico | Início · Pacientes · Treino · Dieta · Núcleo (nefro/cardio, enfermagem, nutrição, fisioterapia) |
Sem "Revista", "Rede" e "Pesquisa" no app; busca (🔎), tema claro/escuro, idiomas e leitura em voz alta continuam disponíveis.

## Como gerar o APK
**Opção A: sem instalar nada (GitHub Actions).** Suba o projeto para um repositório, abra *Actions → android-apk → Run workflow* e informe a URL HTTPS do servidor. Baixe o APK em *Artifacts*.
**Opção B: na sua máquina** (Node 18+, JDK 17, Android SDK com `ANDROID_HOME`):
```
./mobile/build-apk.sh --check                              # confere os requisitos
./mobile/build-apk.sh --server https://seu-dominio.com     # APK de depuração (instalável) em mobile/dist
./mobile/build-apk.sh --server https://seu-dominio.com --release   # APK assinado (cria keystore se preciso)
./install.sh apk                                           # idem, usando APP_URL do .env do servidor
```
Instalar: `adb install mobile/dist/PhysioLab-debug.apk`, ou enviar o arquivo ao celular e permitir "fontes desconhecidas". Para a Play Store, use um AAB assinado (Android Studio) e guarde o keystore.

## Como a integração funciona
- O servidor aceita `Authorization: Bearer` (login com cabeçalho `X-Client: app` devolve o token, válido por 7 dias) e libera CORS para `https://localhost` (origem do app) via `CORS_ORIGINS` no `.env`.
- Na primeira abertura o app mostra o campo "Endereço do servidor" (já preenchido no APK gerado). Sem conexão, o app avisa; não há contas de demonstração no APK.
- Treino concluído, esforço, refeições e demais registros são enviados ao servidor e reenviados quando a internet volta.
- **Requisitos do servidor:** HTTPS com domínio (o Android bloqueia HTTP) e a API em `/api` no mesmo endereço.

## Alternativa sem APK: instalar como app (PWA)
Abra o endereço do portal no Chrome do Android → menu → *Instalar app*. O ícone vai para a tela inicial, abre em tela cheia e funciona offline para as telas já visitadas.

## Lembretes
O paciente ativa em *Meu plano → Lembretes*: o Android agenda notificações locais para medicação, refeições e treinos (Android 13+ pede permissão na primeira vez). Funcionam offline e voltam após reiniciar o aparelho.

## Limitações
O app ainda não tem push enviado pelo servidor (FCM), câmera nativa para a goniometria nem uso offline completo (os registros feitos sem internet são reenviados depois). iOS exige Mac/Xcode (`npx cap add ios`).
