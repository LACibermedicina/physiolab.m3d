# PhysioLab: portal de fisioterapia (código-fonte + instalador único)

Rede profissional, revista pública, gestão clínica, ficha do paciente com grafo 3D de evidências e teleconsulta.
Ecossistema m3d.pro.


## Em produção: https://physiolab.m3d.pro
- `/` app integrado (`app/`): login único, níveis de acesso, Ilha 3D, treino por objetivo/condição/aparelhos, foco imersivo, diário, dieta, jogos, evolução, ciência, portal clínico embutido, gestão e demonstração, em 5 idiomas. A primeira conta de médico ou gestor que abrir vira administradora. Regras em `app/nucleo.js` (cópia idêntica em `api/src/lib/academia/`).
- `/ilha/` Ilha original, avulsa, só demonstração.
- `/portal/` portal clínico com login no servidor (sem contas de demonstração). `/api/` API.
- Na VPS: `/opt/physiolab.m3d` (serviço `physiolab-m3d`, banco `physiolab_m3d`), sem Docker. Credenciais de IA, e-mail e vídeo vêm de `/etc/m3d/comum.env` (`m3d-env`).
- Contas: `physiolab-conta listar | criar EMAIL PAPEL NOME | senha EMAIL`. O 1º acesso fica em `/root/physiolab-acesso.txt`.
- Publicação: `.github/workflows/deploy.yml` a cada push na `main`, se o segredo `VPS_SSH_KEY` existir. O pacote é compilado no GitHub; a VPS só recebe e troca a versão, com volta automática se falhar.

## Estrutura
```
physiolab/
├── install.sh            instalador único (install, check, update, status, test, backup, uninstall)
├── docker-compose.yml    db (PostgreSQL) + api (Next.js) + web (Caddy: portal estático, proxy /api, HTTPS)
├── Caddyfile             site público, cabeçalhos de segurança, cache de mídia
├── .env.example          modelo documentado (o .env real é gerado pelo instalador)
├── portal/               interface (HTML/CSS/JS, sem build)
│   ├── index.html · css/style.css
│   ├── js/ config.js · i18n.js (pt/es/en) · sample.js · app.js
│   ├── img/logo.svg
│   └── media/ img/*.jpg · vid/*.mp4     (ilustrações e vídeos de exemplo, não são fotos reais)
├── api/                  backend Next.js + Prisma + PostgreSQL
│   ├── prisma/schema.prisma · prisma/seed.ts
│   └── src/ lib/ (auth, rbac, audit, ia, mail, agora…) · app/api/… (rotas)
├── tools/                bundle-single-file.py: gera um HTML único a partir de portal/
├── modules/              módulos de jogos (manifest.json + index.html cada)
├── docs/MODULOS.md       guia para criar e instalar novos jogos
├── tests/                testes automáticos (bash tests/all.sh)
├── legacy/               protótipo anterior de gestão clínica (referência)
└── backups/              dumps do banco (gerados por ./install.sh backup)
```

## Experiência de uso (UX)
- **Dock de ícones** (barra inferior no celular, lateral no computador): ícone + nome sempre visíveis e dica ao passar o mouse; o item ativo se destaca com animação.
- **Início** com cartões coloridos por função (pacientes, treino, dieta, pesquisa, rede, núcleo) e frase explicando cada um: um toque leva ao destino.
- **Paciente ativo** em uma faixa fixa: escolha uma vez e Ficha, Treino, Dieta e Grafo já abrem nele (atalhos 📋 🏋 🍽 🧬).
- **Menos passos:** o Treino já abre com objetivos sugeridos pela condição e com as 3 propostas avaliadas; a Dieta oferece "Aplicar sugestão" (modelo + cardápio) em um toque; aprovações mostram confirmação.
- **Busca global** (Ctrl/Cmd+K ou 🔎): telas, pacientes e projetos. Animações respeitam "reduzir movimento" do sistema.

## Jogos terapêuticos (módulos)
Aba **Jogos**: catálogo por especialidade (★ indicados para o paciente ativo), **ativação por profissional solicitante**, jogo no portal e no app, desempenho com métricas ★ da especialidade solicitante, **sugestões de ajuste do método** pelos critérios de cada módulo (o profissional aplica ou ignora), ajuste manual dos parâmetros e **tickets de melhoria contínua** (votos, comentários, status).
Três módulos embutidos: Memória visual (neuro, geri), Reação rápida (neuro, orto) e Respiração guiada (resp, geri). **Novos jogos** instalam-se sem alterar o portal (manifesto + HTML único, isolados em sandbox sem rede) e só entram no catálogo após **revisão por duas chaves** (SHA-256, análise estática, aprovação por outro revisor): guia em `docs/MODULOS.md`, validador em `tools/pack-modules.py`.
API: `/api/jogos/modulos`, `/atribuicoes`, `/sessoes`, `/tickets` (só métricas declaradas são gravadas; instalação por médico/gestor).

## Testes automáticos
`bash tests/all.sh` (Node 22): lógica dos jogos jogada automaticamente, telas e perfis (web e app), fluxos de jogos (profissional e paciente), modo servidor, sincronização, lembretes e bibliotecas da API (permissões, CORS, validação de módulos).

## Aplicativo Android (APK) e instalação como app
Pasta `mobile/` (Capacitor): o app embute o portal e usa o **mesmo servidor** (login com token Bearer, CORS liberado para o app). A interface mostra só o que serve ao perfil (paciente, fisioterapeuta, nutricionista ou médico).
Gerar o APK: `./install.sh apk` (usa o endereço HTTPS do `.env`), `./mobile/build-apk.sh --server https://seu-dominio.com`, ou o workflow `.github/workflows/android-apk.yml` (sem instalar nada). Detalhes em `mobile/LEIA-ME.md`.
Sem APK: o portal também é instalável como app pelo navegador (PWA: manifesto, ícones e funcionamento offline das telas já abertas).

## Visualizador
`visualizador/PhysioLab-visualizador.html`: um único arquivo, abre com duplo clique, sem servidor (modo demonstração). `./install.sh preview` serve a pasta `portal/` localmente sem Docker.

## Servidor completo (API) e modo servidor do portal
API: autenticação, pacientes, SOAP, caso clínico, exames, parâmetros diários, teleconsulta, consultores, projetos, protocolos, escrita e avaliação de treino por IA, e planos
(`GET/PUT/PATCH /api/pacientes/:id/treino` e `/dieta`: plano definido pelo profissional e registros diários do paciente).
**Portal em modo servidor** (detecta `/api/health`; selo "● Servidor"): login pelo servidor, carga dos pacientes no escopo do usuário e sincronização automática de:
cadastro, treino, dieta e registros do paciente (exercícios feitos, esforço, refeições), **diário** (água, atividade, dor EVA e o diário do Núcleo: humor, medicações, copos), **exames** e **evolução** (medições de funcionalidade).
**Vários aparelhos:** a cada minuto, ao voltar o foco da tela e ao reconectar, o portal envia o que é local e traz o que mudou no servidor (celular e computador enxergam os mesmos dados). Só mudanças são enviadas e falhas são reenviadas; a tela não é redesenhada se você estiver digitando.
Limite conhecido: se dois aparelhos editarem o mesmo campo do mesmo dia ao mesmo tempo, vale a última gravação.
Ainda locais: pesquisa, mural e stories, e o módulo de equipe/contas em modo demonstração (no servidor usam `/api/pacientes/:id/equipe` e `/conta`).

## Lembretes (treino, refeições e medicação)
O paciente liga os lembretes em "Meu plano": o app agenda **notificações locais** (funcionam sem internet) para as medicações, as refeições do cardápio e os dias de treino conforme a frequência do plano (2x seg/qui, 3x seg/qua/sex, 4x seg/ter/qui/sex…), no horário escolhido.
No APK usa o plugin `@capacitor/local-notifications` (o `build-apk.sh` já inclui e adiciona a permissão `POST_NOTIFICATIONS`); no navegador funciona enquanto a página estiver aberta. Há botão de teste (5 s).
**Não incluído:** push enviado pelo servidor (Firebase/FCM), que exige conta e credenciais do Firebase e o arquivo `google-services.json`; os lembretes de hoje não avisam o paciente sobre mudanças feitas pelo profissional enquanto o app está fechado.

## Rede de pesquisa e escrita científica
Aba **Pesquisa** (pesquisadores logados): projetos com painel de desenvolvimento (7 etapas, tarefas, equipe, protocolo), perfis de pesquisadores,
biblioteca de protocolos e assistente de escrita por seção (resumo, introdução, métodos, resultados, discussão) guiado pelo protocolo escolhido.
- **Perfil de pesquisa** (especialidade + nível: graduação, especialista/mestrado, doutorado/sênior) define os protocolos sugeridos.
- **Prioridade:** seus protocolos → OMS → órgãos oficiais nacionais → sociedades/órgãos internacionais da especialidade → comunidade.
  Sem o **filtro global**, aparecem só os seus e os oficiais da sua especialidade e nível; com o filtro global, todos os protocolos da plataforma, na mesma ordem.
- **Protocolos** (`portal/js/protocols.js` e `api/prisma/protocolos.json`) são referências para conferência: confirme sempre a versão vigente na fonte oficial. Os itens "comunidade" são exemplos.
- **Modo demonstração:** o rascunho é um modelo gerado localmente a partir do protocolo. Na API, `POST /api/escrita` redige com IA (failsafe) usando protocolo, nível e dados do projeto, sem inventar referências, e `PUT /api/escrita` salva o manuscrito.
- API: `/api/protocolos` (lista priorizada, `?global=1`), `/api/projetos`, `/api/projetos/:id`, `/api/escrita`.

## Núcleo multiprofissional (aba "Núcleo")
Inspirado no resumo funcional do LiveCore: 9 visões sobre o mesmo paciente pseudonimizado (paciente/cuidador, cozinha/família, enfermagem, nutrição renal, nutrologia, nefro/cardio, fisioterapia, psicologia e pesquisa governada em tema escuro), resumo longitudinal fixo
(pseudônimo, condições, origem e data dos dados, pendências), alertas contextuais (potássio, retenção de líquido), tema claro/escuro, idiomas PT/ES/EN, leitura em voz alta com velocidade, alvos de toque ≥ 44 px, foco visível,
exportação para PDF A4 (impressão com margens de 1 cm), tour de 4 passos, simulador de dupla chave e pré-visualização local de imagem.
Dados de demonstração (`DAT` em `portal/js/app.js`); em produção viriam da API. Não há ainda fichas ilustrativas de preparo na visão cozinha/família.

## Treino e dieta
- **Treino** (fisioterapeuta): escolha o paciente, os objetivos e as observações; o portal detecta restrições na história clínica (hipertensão, alto impacto, risco de quedas, limitação respiratória, pós-LCA), filtra os exercícios por critérios e gera 3 propostas (conservadora, equilibrada, progressiva) com nota de segurança, alinhamento aos objetivos, progressão e adesão.
  O prompt de avaliação pode ser visualizado. **No portal a pontuação é por regras transparentes (não é IA);** `POST /api/treino/avaliar` envia o mesmo prompt, com a história anonimizada, à IA do servidor. Aprovado, o treino aparece para o paciente, com checklist e RPE do dia.
- **Dieta** (médico/nutricionista/fisioterapeuta): escolha o modelo terapêutico (renal, hipertensão, sarcopenia, respiratória, esporte), monte o cardápio por refeição com totais animados contra metas e limites (K, Na, P), ou use "Sugerir cardápio". O paciente vê o cardápio do dia e marca o que comeu.
  Valores nutricionais aproximados, só para demonstração.

## Instalação
Requisitos: Linux/macOS/WSL com Docker Compose v2, openssl e curl; ≥ 2 GB de RAM; ≥ 5 GB de disco.
```
./install.sh                          # interativo
./install.sh --yes --email adm@x.com --domain portal.exemplo.com   # sem perguntas, com HTTPS automático
./install.sh check                    # só diagnóstico (não altera nada)
```
O instalador, em 5 etapas: (1) verifica sistema, Docker, memória, disco, portas, relógio, internet e DNS do domínio;
(2) gera ou revisa o `.env` (segredos aleatórios, permissão 600, coerência entre APP_URL, cookies e banco; corrige o que é seguro corrigir e guarda cópia `.env.bak.*`);
(3) constrói e sobe a pilha; (4) cria o administrador (senha provisória exibida uma única vez, nunca gravada em log);
(5) valida portal, API, proteção das rotas e HTTPS. Pode ser executado de novo com segurança.

Chaves opcionais (IA, e-mail, vídeo): informe quando perguntado ou exporte antes de rodar com `--yes`
(`GEMINI_API_KEY`, `OPENAI_API_KEY`, `POLLINATIONS_API_KEY`, `ANTHROPIC_API_KEY`, `SMTP_*`, `AGORA_*`).
`./install.sh test` valida cada integração sem exibir as chaves. A IA usa failsafe: Gemini → OpenAI → Pollinations → Claude;
com dados de pacientes o Pollinations (serviço público) é ignorado.

## Operação
`./install.sh status` · `./install.sh backup` (agendar no cron e copiar para fora do servidor) · `./install.sh update` · `./install.sh uninstall [--purge]`.

## Estado atual e pendências (leia antes de usar com dados reais)
- O instalador foi validado aqui com um Docker simulado; não foi executado com Docker real. A API também não foi compilada neste ambiente.
- O portal funciona em **modo demonstração** (dados em localStorage); ainda não consome a API. Falta ligar login, pacientes, ficha, diário e teleconsulta às rotas e abrir a rota `/tele/:código`.
- Antes de produção: gerar migrations (`npx prisma migrate dev`), versionar `package-lock.json`, revisão de segurança, MFA, recuperação de senha, LGPD (base legal, consentimento, RIPD, retenção de prontuário) e contratos com operadores de IA/e-mail/vídeo.
- Credenciais: nunca versione o `.env`. Chaves que já circularam em conversas ou repositórios devem ser revogadas e substituídas.
