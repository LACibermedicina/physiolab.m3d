// Dicionário: chave|pt|es|en (uma linha por chave)
const D=`brand|Rede de fisioterapia baseada em evidências|Red de fisioterapia basada en evidencias|Evidence-based physiotherapy network
mag|Revista|Revista|Magazine
net|Rede|Red|Network
cli|Minha clínica|Mi clínica|My clinic
pac|Meu plano|Mi plan|My plan
login|Entrar|Ingresar|Sign in
logout|Sair|Salir|Sign out
signup|Criar conta|Crear cuenta|Sign up
name|Nome|Nombre|Name
email|E-mail|Correo|Email
pass|Senha (mín. 10)|Contraseña (mín. 10)|Password (min. 10)
invite|Código de indicação|Código de invitación|Invitation code
popular|Mais lidas|Más leídas|Most read
all|Todos|Todos|All
read|Ler|Leer|Read
back|Voltar|Volver|Back
reads|leituras|lecturas|reads
th_resp|Respiratória|Respiratoria|Respiratory
th_orto|Ortopedia e esporte|Ortopedia y deporte|Orthopedics & sport
th_geri|Gerontologia|Gerontología|Geriatrics
th_neuro|Neurologia|Neurología|Neurology
acu|Acupuntura|Acupuntura|Acupuncture
feed|Mural|Muro|Feed
polls|Enquetes|Encuestas|Polls
stories|Stories|Stories|Stories
write|Redação|Redacción|Newsroom
listings|Vagas e eventos|Empleos y eventos|Jobs & events
share|Compartilhe técnica, protocolo ou estudo|Comparte técnica, protocolo o estudio|Share a technique, protocol or study
post|Publicar|Publicar|Post
title|Título|Título|Title
theme|Tema|Tema|Topic
question|Pergunta|Pregunta|Question
options|Opções (separe por vírgula)|Opciones (separadas por coma)|Options (comma-separated)
source|Fonte/evidência|Fuente/evidencia|Source/evidence
sample|n do estudo|n del estudio|Study n
create|Criar|Crear|Create
verified|Verificado: fonte e n ≥ 30|Verificado: fuente y n ≥ 30|Verified: source and n ≥ 30
weak|Evidência insuficiente|Evidencia insuficiente|Insufficient evidence
votes|votos|votos|votes
upload|Enviar vídeo vertical|Subir video vertical|Upload vertical video
novideo|Nenhum story ainda|Aún no hay stories|No stories yet
media|Imagem ou vídeo (opcional)|Imagen o video (opcional)|Image or video (optional)
job|Vaga|Empleo|Job
event|Evento|Evento|Event
add|Adicionar|Añadir|Add
patients|Pacientes|Pacientes|Patients
describe|Descreva o paciente: nome, idade, queixa…|Describe al paciente: nombre, edad, motivo…|Describe the patient: name, age, complaint…
adh|Adesão|Adherencia|Adherence
refer|Indicar profissional|Derivar profesional|Refer professional
gen|Gerar link temporário (24 h)|Generar enlace temporal (24 h)|Generate temporary link (24 h)
plan|Plano do fisioterapeuta|Plan del fisioterapeuta|Therapist plan
act|Atividades|Actividades|Activities
nut|Alimentação|Alimentación|Nutrition
dev|Dispositivos|Dispositivos|Devices
vid|Vídeos de execução|Videos de ejecución|Exercise videos
join|Entrar na videochamada|Entrar a la videollamada|Join video call
code|Código de acesso|Código de acceso|Access code
lgpd|LGPD: dados de pacientes ficam fora da rede social e só são compartilhados com consentimento.|LGPD: los datos de pacientes quedan fuera de la red social y solo se comparten con consentimiento.|LGPD: patient data stays outside the social network and is shared only with consent.
samplenote|Conteúdo de exemplo.|Contenido de ejemplo.|Sample content.
bad|Dados inválidos ou código de indicação inexistente.|Datos inválidos o código de invitación inexistente.|Invalid data or unknown invitation code.
badlogin|E-mail ou senha incorretos.|Correo o contraseña incorrectos.|Wrong email or password.
vidcall|Videochamada: exige o servidor de vídeo (token Agora gerado no backend). Sala:|Videollamada: requiere el servidor de video (token Agora generado en el backend). Sala:|Video call: requires the video server (Agora token issued by the backend). Room:
badcode|Código inválido ou expirado.|Código inválido o expirado.|Invalid or expired code.
valid|Válido até|Válido hasta|Valid until
yourcodes|Seus códigos de indicação:|Tus códigos de invitación:|Your invitation codes:
dtitle|Meu diário de hoje|Mi diario de hoy|My diary for today
dwater|Água|Agua|Water
dact|Atividade|Actividad|Activity
dpain|Dor (0–10)|Dolor (0–10)|Pain (0–10)
dnote|Seu fisioterapeuta vê estes registros na sua ficha.|Tu fisioterapeuta ve estos registros en tu ficha.|Your physiotherapist sees these entries in your file.
ddiary|Diário do paciente (7 dias)|Diario del paciente (7 días)|Patient diary (7 days)
funit|Unidade|Unidad|Unit
fadd|Registrar medição ou exame|Registrar medición o examen|Log a measurement or test
fmeas|Adicionar medição|Añadir medición|Add measurement
fnote|Cada medição de funcionalidade vira um novo ponto no tempo do grafo. Exames alterados reduzem levemente as probabilidades a partir da semana em que foram coletados.|Cada medición de funcionalidad se convierte en un nuevo punto en el tiempo del grafo. Los exámenes alterados reducen levemente las probabilidades desde la semana en que se recogieron.|Each function measurement becomes a new time point in the graph. Abnormal tests slightly lower the probabilities from the week they were collected.
gpen|Efeito de exames alterados|Efecto de exámenes alterados|Effect of abnormal tests
fdata|Dados do paciente|Datos del paciente|Patient data
fhist|História clínica|Historia clínica|Clinical history
fres|Desfechos esperados (hoje)|Desenlaces esperados (hoy)|Expected outcomes (now)
ftl|Linha do tempo|Línea de tiempo|Timeline
fexam|Exame|Examen|Test
fval|Valor|Valor|Value
fref|Referência|Referencia|Reference
fdate|Data|Fecha|Date
fstat|Situação|Situación|Status
fnone|Sem registros.|Sin registros.|No records.
fage|Idade|Edad|Age
fsex|Sexo|Sexo|Sex
fresp|Fisioterapeuta responsável|Fisioterapeuta responsable|Responsible physiotherapist
finsur|Convênio|Seguro|Insurance
fstart|Início do tratamento|Inicio del tratamiento|Treatment start
fcontact|Contato (mascarado)|Contacto (enmascarado)|Contact (masked)
fnormal|normal|normal|normal
falt|alterado|alterado|abnormal
fexams|Exames|Exámenes|Lab tests
flast|Funcionalidade atual|Funcionalidad actual|Current function
t_sr|Revisão sistemática|Revisión sistemática|Systematic review
t_rct|Ensaio clínico|Ensayo clínico|Clinical trial
t_coh|Coorte|Cohorte|Cohort
t_con|Consenso|Consenso|Consensus
x_ex|exercício progressivo|ejercicio progresivo|progressive exercise
x_nm|treino neuromuscular|entrenamiento neuromuscular|neuromuscular training
x_ret|critérios de retorno|criterios de retorno|return criteria
x_pain|controle de dor e edema|control de dolor y edema|pain and swelling control
x_multi|treino multicomponente|entrenamiento multicomponente|multicomponent training
x_bal|treino de equilíbrio|entrenamiento de equilibrio|balance training
x_amb|avaliação multidimensional|evaluación multidimensional|multidimensional assessment
x_rmt|treino muscular respiratório|entrenamiento muscular respiratorio|respiratory muscle training
x_rehab|reabilitação pulmonar|rehabilitación pulmonar|pulmonary rehabilitation
x_self|autogestão|autogestión|self-management
x_task|treino orientado à tarefa|entrenamiento orientado a la tarea|task-oriented training
x_gait|treino de marcha|entrenamiento de marcha|gait training
x_comp|prevenção de complicações|prevención de complicaciones|complication prevention
o_force|Força e função|Fuerza y función|Strength & function
o_pain|Dor ≤ 3|Dolor ≤ 3|Pain ≤ 3
o_rts|Retorno ao esporte|Regreso al deporte|Return to sport
o_gait|Marcha e força|Marcha y fuerza|Gait & strength
o_falls|Menor risco de quedas|Menor riesgo de caídas|Lower fall risk
o_adl|Autonomia nas AVD|Autonomía en AVD|ADL independence
o_dysp|Menos dispneia|Menos disnea|Less dyspnea
o_exer|Tolerância ao esforço|Tolerancia al esfuerzo|Exercise tolerance
o_aut|Autonomia sustentada|Autonomía sostenida|Sustained independence
o_mob|Mobilidade funcional|Movilidad funcional|Functional mobility
o_bal|Equilíbrio|Equilibrio|Balance
o_part|Participação|Participación|Participation
graph|Grafo 3D de evidências|Grafo 3D de evidencias|3D evidence graph
gweek|Semana|Semana|Week
gscore|funcionalidade|funcionalidad|function
gexp|esperado|esperado|expected
gcond|Condição|Condición|Condition
grecalc|recalculado|recalculado|recalculated
glocked|disponível a partir da semana|disponible desde la semana|available from week
gev|Evidência|Evidencia|Evidence
glevel|nível|nivel|level
gplay|▶ Reproduzir|▶ Reproducir|▶ Play
gpause|❚❚ Pausar|❚❚ Pausar|❚❚ Pause
ghint|Arraste para girar · toque em um ponto do tempo para recalcular|Arrastra para girar · toca un punto del tiempo para recalcular|Drag to rotate · tap a time point to recalculate
gmodel|Modelo ilustrativo: as evidências listadas são exemplos genéricos, sem citação. A probabilidade de cada desfecho combina o nível das evidências, a funcionalidade medida e o desvio em relação à curva esperada, e é recalculada em cada ponto no tempo. Não substitui o julgamento clínico.|Modelo ilustrativo: las evidencias listadas son ejemplos genéricos, sin cita. La probabilidad de cada desenlace combina el nivel de las evidencias, la funcionalidad medida y la desviación respecto a la curva esperada, y se recalcula en cada punto del tiempo. No sustituye el juicio clínico.|Illustrative model: the listed evidence items are generic examples, without citations. Each outcome probability combines evidence level, measured function and deviation from the expected curve, and is recalculated at every time point. It does not replace clinical judgment.
samplemedia|Ilustração e vídeo gerados como exemplo; não são fotos reais de pacientes.|Ilustración y video generados como ejemplo; no son fotos reales de pacientes.|Illustration and video generated as an example; they are not real patient photos.
lab|Pesquisa|Investigación|Research
projects|Projetos|Proyectos|Projects
researchers|Pesquisadores|Investigadores|Researchers
protocols|Protocolos|Protocolos|Protocols
writing|Escrita científica|Escritura científica|Scientific writing
follow|Seguir|Seguir|Follow
following|Seguindo|Siguiendo|Following
lookfor|Busca colaboradores|Busca colaboradores|Seeking collaborators
open|Abrir|Abrir|Open
newproj|Criar projeto|Crear proyecto|Create project
ptitle|Título do projeto|Título del proyecto|Project title
advance|Avançar etapa|Avanzar etapa|Advance stage
writeit|Escrever o trabalho|Escribir el trabajo|Write the paper
pipeline|Etapas do projeto|Etapas del proyecto|Project stages
tasks|Tarefas|Tareas|Tasks
addtask|Nova tarefa|Nueva tarea|New task
team|Equipe|Equipo|Team
protocol|Protocolo do projeto|Protocolo del proyecto|Project protocol
myprof|Meu perfil de pesquisa (define os protocolos sugeridos)|Mi perfil de investigación (define los protocolos sugeridos)|My research profile (sets suggested protocols)
gfilter|Incluir todos os protocolos da plataforma|Incluir todos los protocolos de la plataforma|Include all platform protocols
prio|Prioridade: seus protocolos → OMS → órgãos oficiais nacionais → sociedades e órgãos internacionais da especialidade → comunidade.|Prioridad: tus protocolos → OMS → organismos oficiales nacionales → sociedades y organismos internacionales de la especialidad → comunidad.|Priority: your protocols → WHO → national official bodies → international specialty societies and bodies → community.
protname|Nome do seu protocolo|Nombre de tu protocolo|Your protocol name
prottext|Etapas, critérios, observações…|Etapas, criterios, observaciones…|Steps, criteria, notes…
addprot|Adicionar meu protocolo|Añadir mi protocolo|Add my protocol
applyprot|Protocolo aplicado ao texto|Protocolo aplicado al texto|Protocol applied to the text
genai|Gerar rascunho com IA|Generar borrador con IA|Draft with AI
checklist|Checklist|Lista de verificación|Checklist
words|palavras|palabras|words
draftnote|Rascunho-modelo gerado localmente a partir do protocolo; no servidor a IA redige com o protocolo, o nível do usuário e os dados do projeto. Revise tudo e não invente referências.|Borrador-modelo generado localmente a partir del protocolo; en el servidor la IA redacta con el protocolo, el nivel del usuario y los datos del proyecto. Revisa todo y no inventes referencias.|Template draft generated locally from the protocol; on the server the AI writes using the protocol, the user level and project data. Review everything and do not invent references.
lv_grad|Graduação|Grado|Undergraduate
lv_esp|Especialista / mestrado|Especialista / máster|Specialist / master’s
lv_dr|Doutorado / sênior|Doctorado / sénior|Doctorate / senior
pt_own|Meu protocolo|Mi protocolo|My protocol
pt_who|OMS|OMS|WHO
pt_nat|Oficial nacional|Oficial nacional|National official
pt_int|Internacional|Internacional|International
pt_com|Comunidade|Comunidad|Community
sc_rct|Ensaio clínico|Ensayo clínico|Clinical trial
sc_sr|Revisão sistemática|Revisión sistemática|Systematic review
sc_obs|Observacional|Observacional|Observational
sc_case|Relato de caso|Caso clínico|Case report
sc_cl|Prática clínica|Práctica clínica|Clinical practice
sc_eth|Ética em pesquisa|Ética en investigación|Research ethics
st_idea|Ideia e pergunta|Idea y pregunta|Idea and question
st_prot|Protocolo|Protocolo|Protocol
st_eth|Comitê de ética|Comité de ética|Ethics review
st_coll|Coleta de dados|Recogida de datos|Data collection
st_anal|Análise|Análisis|Analysis
st_writ|Redação|Redacción|Writing
st_subm|Submissão|Envío|Submission
ms_abs|Resumo|Resumen|Abstract
ms_intro|Introdução|Introducción|Introduction
ms_meth|Métodos|Métodos|Methods
ms_res|Resultados|Resultados|Results
ms_disc|Discussão|Discusión|Discussion
h_abs|Objetivo; Método; Principais resultados; Conclusão|Objetivo; Método; Principales resultados; Conclusión|Objective; Method; Main results; Conclusion
h_intro|Contexto do problema; Lacuna na literatura; Objetivo; Hipótese|Contexto del problema; Brecha en la literatura; Objetivo; Hipótesis|Problem context; Literature gap; Objective; Hypothesis
h_disc|Interpretação dos resultados; Comparação com a literatura; Limitações; Implicações clínicas; Próximos passos|Interpretación de los resultados; Comparación con la literatura; Limitaciones; Implicaciones clínicas; Próximos pasos|Interpretation of results; Comparison with literature; Limitations; Clinical implications; Next steps
h_rct_m|Desenho e local; Elegibilidade; Randomização e cegamento; Intervenções (TIDieR); Desfechos primário e secundários; Tamanho amostral; Análise estatística|Diseño y lugar; Elegibilidad; Aleatorización y cegamiento; Intervenciones (TIDieR); Desenlaces primario y secundarios; Tamaño muestral; Análisis estadístico|Design and setting; Eligibility; Randomization and blinding; Interventions (TIDieR); Primary and secondary outcomes; Sample size; Statistical analysis
h_rct_r|Fluxograma de participantes; Características basais; Adesão; Desfechos com efeito e IC; Eventos adversos|Diagrama de participantes; Características basales; Adherencia; Desenlaces con efecto e IC; Eventos adversos|Participant flow diagram; Baseline characteristics; Adherence; Outcomes with effect and CI; Adverse events
h_sr_m|Registro do protocolo; Estratégia de busca por base; Critérios de inclusão; Seleção e extração em dupla; Risco de viés; Métodos de síntese|Registro del protocolo; Estrategia de búsqueda por base; Criterios de inclusión; Selección y extracción por pares; Riesgo de sesgo; Métodos de síntesis|Protocol registration; Search strategy by database; Inclusion criteria; Duplicate selection and extraction; Risk of bias; Synthesis methods
h_sr_r|Fluxograma PRISMA; Características dos estudos; Risco de viés; Resultados da síntese; Certeza da evidência (GRADE)|Diagrama PRISMA; Características de los estudios; Riesgo de sesgo; Resultados de la síntesis; Certeza de la evidencia (GRADE)|PRISMA flow diagram; Study characteristics; Risk of bias; Synthesis results; Certainty of evidence (GRADE)
h_obs_m|Desenho; Local e período; Participantes; Variáveis; Fontes de dados; Vieses; Tamanho amostral; Métodos estatísticos|Diseño; Lugar y período; Participantes; Variables; Fuentes de datos; Sesgos; Tamaño muestral; Métodos estadísticos|Design; Setting and period; Participants; Variables; Data sources; Bias; Sample size; Statistical methods
h_obs_r|Participantes em cada etapa; Dados descritivos; Resultados com estimativas e IC; Análises adicionais|Participantes en cada etapa; Datos descriptivos; Resultados con estimaciones e IC; Análisis adicionales|Participants at each stage; Descriptive data; Results with estimates and CI; Additional analyses
h_case_m|Paciente (anonimizado); Histórico; Avaliação; Intervenção; Cronologia; Consentimento e aprovação ética|Paciente (anonimizado); Antecedentes; Evaluación; Intervención; Cronología; Consentimiento y aprobación ética|Patient (de-identified); History; Assessment; Intervention; Timeline; Consent and ethics approval
h_case_r|Evolução; Desfechos clínicos; Adesão; Eventos adversos; Perspectiva do paciente|Evolución; Desenlaces clínicos; Adherencia; Eventos adversos; Perspectiva del paciente|Progress; Clinical outcomes; Adherence; Adverse events; Patient perspective
care|Núcleo|Núcleo|Core
c_pac|Paciente / cuidador|Paciente / cuidador|Patient / caregiver
c_coz|Cozinha / família|Cocina / familia|Kitchen / family
c_enf|Enfermagem|Enfermería|Nursing
c_nrn|Nutrição renal|Nutrición renal|Renal nutrition
c_nut|Nutrologia|Nutriología|Nutrology
c_nef|Nefro / cardio|Nefro / cardio|Nephro / cardio
c_fis|Fisioterapia|Fisioterapia|Physiotherapy
c_psi|Psicologia|Psicología|Psychology
c_pes|Pesquisa governada|Investigación gobernada|Governed research
c_pseudo|Paciente pseudonimizado|Paciente seudonimizado|Pseudonymized patient
c_ckd|DRC estágio 4|ERC estadio 4|CKD stage 4
c_htn|Hipertensão|Hipertensión|Hypertension
c_upd|Atualizado|Actualizado|Updated
c_src|Origem|Origen|Source
c_man|manual|manual|manual
c_wear|wearable|wearable|wearable
c_pend|Pendências|Pendientes|Pending
c_k|Potássio|Potasio|Potassium
c_p|Fósforo|Fósforo|Phosphorus
c_bp|Pressão arterial|Presión arterial|Blood pressure
c_hr|Freq. cardíaca|Frec. cardíaca|Heart rate
c_w|Peso|Peso|Weight
c_bmi|IMC|IMC|BMI
c_mm|Massa muscular|Masa muscular|Muscle mass
c_kcal|Calorias (consumo/meta)|Calorías (consumo/meta)|Calories (intake/goal)
c_ur|Diurese|Diuresis|Urine output
c_st|Passos|Pasos|Steps
c_gr|Força de preensão|Fuerza de prensión|Grip strength
c_ad|Adesão à dieta|Adherencia a la dieta|Diet adherence
c_water|Hidratação (copos)|Hidratación (vasos)|Hydration (cups)
c_cup|+1 copo de água|+1 vaso de agua|+1 glass of water
c_mood|Humor de hoje|Estado de ánimo de hoy|Today’s mood
c_net|Rede de apoio familiar (1–3)|Red de apoyo familiar (1–3)|Family support network (1–3)
c_mob|Nível de mobilidade assistida (1–5)|Nivel de movilidad asistida (1–5)|Assisted mobility level (1–5)
c_meds|Medicações|Medicaciones|Medications
c_m1|Anti-hipertensivo|Antihipertensivo|Antihypertensive
c_m2|Quelante de fósforo|Quelante de fósforo|Phosphate binder
c_m3|Vitamina D|Vitamina D|Vitamin D
c_late|atrasado|atrasado|overdue
c_meals|Próximas refeições|Próximas comidas|Upcoming meals
c_ml1|Café da manhã|Desayuno|Breakfast
c_ml2|Almoço|Almuerzo|Lunch
c_ml3|Jantar|Cena|Dinner
c_allow|Permitido|Permitido|Allowed
c_forb|Evitar (potássio/sódio)|Evitar (potasio/sodio)|Avoid (potassium/sodium)
f_rice|Arroz|Arroz|Rice
f_egg|Ovo|Huevo|Egg
f_apple|Maçã|Manzana|Apple
f_banana|Banana|Plátano|Banana
f_tomato|Tomate|Tomate|Tomato
f_potato|Batata|Papa|Potato
f_salt|Sal|Sal|Salt
c_alk|Potássio acima da faixa (3,5–5,1): revisar dieta e medicações.|Potasio sobre el rango (3,5–5,1): revisar dieta y medicaciones.|Potassium above range (3.5–5.1): review diet and medications.
c_alf|Possível retenção de líquido: pressão elevada e diurese baixa.|Posible retención de líquidos: presión elevada y diuresis baja.|Possible fluid retention: high blood pressure and low urine output.
c_coh|Estudos ativos|Estudios activos|Active studies
c_pub|Publicações|Publicaciones|Publications
c_part|Participantes consentidos|Participantes consentidos|Consented participants
c_gov|Ambiente analítico: dados agregados, pseudonimizados e de participantes consentidos.|Entorno analítico: datos agregados, seudonimizados y de participantes consentidos.|Analytical environment: aggregated, pseudonymized data from consented participants.
c_theme|Alternar tema claro/escuro|Alternar tema claro/oscuro|Toggle light/dark theme
c_audio|Ouvir esta tela|Escuchar esta pantalla|Listen to this screen
c_pause|Pausar|Pausar|Pause
c_pdf|Exportar PDF A4|Exportar PDF A4|Export A4 PDF
c_tour|Tour guiado|Tour guiado|Guided tour
c_next|Próximo|Siguiente|Next
c_skip|Pular|Omitir|Skip
c_start|Começar|Comenzar|Start
c_t1|Escolha a visão profissional ou pessoal no seletor: a tela se reorganiza sem perder o paciente.|Elige la vista profesional o personal en el selector: la pantalla se reorganiza sin perder al paciente.|Pick a professional or personal view in the selector: the screen reorganizes without losing the patient.
c_t2|O resumo fixo mostra o paciente pseudonimizado, a origem e a data dos dados e as pendências.|El resumen fijo muestra al paciente seudonimizado, el origen y la fecha de los datos y los pendientes.|The pinned summary shows the pseudonymized patient, data source and date, and pending items.
c_t3|Use "Ouvir esta tela", o tema claro/escuro e o PDF A4 para acessibilidade e relatórios.|Usa "Escuchar esta pantalla", el tema claro/oscuro y el PDF A4 para accesibilidad e informes.|Use "Listen to this screen", the light/dark theme and the A4 PDF for accessibility and reports.
c_t4|A pesquisa governada usa tema escuro e só mostra dados agregados de participantes consentidos.|La investigación gobernada usa tema oscuro y solo muestra datos agregados de participantes consentidos.|Governed research uses a dark theme and only shows aggregated data from consented participants.
c_twok|Simulador de dupla chave|Simulador de doble llave|Two-key simulator
c_twok_d|O acesso a dados sensíveis só é liberado com duas aprovações independentes (demonstração).|El acceso a datos sensibles solo se libera con dos aprobaciones independientes (demostración).|Access to sensitive data is released only with two independent approvals (demo).
c_keyA|Chave A: responsável|Llave A: responsable|Key A: owner
c_keyB|Chave B: segurança/DPO|Llave B: seguridad/DPO|Key B: security/DPO
c_released|Acesso liberado|Acceso liberado|Access released
c_locked|Bloqueado: faltam chaves|Bloqueado: faltan llaves|Locked: keys missing
c_img|Pré-visualizar imagem local (não é enviada)|Previsualizar imagen local (no se envía)|Preview local image (not uploaded)
c_demo|Dados de demonstração. Não use para decisões clínicas.|Datos de demostración. No usar para decisiones clínicas.|Demo data. Do not use for clinical decisions.
trn|Treino|Entrenamiento|Training
diet|Dieta|Dieta|Diet
g_str|Força|Fuerza|Strength
g_mob|Mobilidade|Movilidad|Mobility
g_end|Resistência|Resistencia|Endurance
g_bal|Equilíbrio / quedas|Equilibrio / caídas|Balance / falls
g_rts|Retorno ao esporte|Regreso al deporte|Return to sport
g_pain|Controle de dor|Control del dolor|Pain control
r_hta|Hipertensão: esforço moderado (RPE ≤ 6), sem prender a respiração|Hipertensión: esfuerzo moderado (RPE ≤ 6), sin contener la respiración|Hypertension: moderate effort (RPE ≤ 6), no breath-holding
r_imp|Articulações ou ossos frágeis: sem alto impacto|Articulaciones o huesos frágiles: sin alto impacto|Fragile joints or bone: no high impact
r_fall|Risco de quedas: incluir equilíbrio e supervisão|Riesgo de caídas: incluir equilibrio y supervisión|Fall risk: include balance and supervision
r_resp|Limitação respiratória: RPE ≤ 5 e monitorar SpO₂|Limitación respiratoria: RPE ≤ 5 y monitorizar SpO₂|Respiratory limitation: RPE ≤ 5 and monitor SpO₂
r_acl|Pós-LCA: pliometria só com funcionalidade ≥ 60|Post-LCA: pliometría solo con funcionalidad ≥ 60|Post-ACL: plyometrics only with function ≥ 60
t_goals|Objetivos do fisioterapeuta/médico|Objetivos del fisioterapeuta/médico|Physiotherapist/physician goals
t_note|Observações do profissional (entram no prompt)|Observaciones del profesional (entran en el prompt)|Clinician notes (included in the prompt)
t_restr|Restrições detectadas na história|Restricciones detectadas en la historia|Restrictions detected in the history
t_gen|Gerar e avaliar propostas|Generar y evaluar propuestas|Generate and evaluate proposals
t_prompt|Ver prompt de avaliação|Ver prompt de evaluación|View evaluation prompt
t_best|Melhor avaliada|Mejor evaluada|Best rated
t_approve|Aprovar e enviar ao paciente|Aprobar y enviar al paciente|Approve and send to patient
t_approved|Treino aprovado|Entrenamiento aprobado|Approved training
t_safe|Segurança|Seguridad|Safety
t_align|Alinhamento aos objetivos|Alineación con los objetivos|Goal alignment
t_prog|Progressão|Progresión|Progression
t_adh|Adesão estimada|Adherencia estimada|Estimated adherence
t_week|x/semana|x/semana|x/week
t_rpe|esforço (RPE)|esfuerzo (RPE)|effort (RPE)
t_today|Treino de hoje|Entrenamiento de hoy|Today’s training
t_rpef|Como foi o esforço (1–10)?|¿Cómo fue el esfuerzo (1–10)?|How hard was it (1–10)?
t_aidisc|Pontuação por regras transparentes. A IA do servidor usa o prompt acima, e um profissional revisa antes de aprovar.|Puntuación por reglas transparentes. La IA del servidor usa el prompt anterior y un profesional revisa antes de aprobar.|Scored by transparent rules. The server AI uses the prompt above, and a professional reviews before approval.
p_cons|Conservadora|Conservadora|Conservative
p_bal|Equilibrada|Equilibrada|Balanced
p_prog|Progressiva|Progresiva|Progressive
e_squat|Agachamento|Sentadilla|Squat
e_bridge|Ponte glútea|Puente de glúteo|Glute bridge
e_row|Remada com elástico|Remo con banda|Banded row
e_walk|Caminhada|Caminata|Walking
e_bal|Equilíbrio unipodal|Equilibrio monopodal|Single-leg balance
e_sts|Sentar e levantar|Sentarse y levantarse|Sit-to-stand
e_breath|Respiração diafragmática|Respiración diafragmática|Diaphragmatic breathing
e_jump|Saltos (pliometria)|Saltos (pliometría)|Jumps (plyometrics)
e_cycle|Bicicleta leve|Bicicleta suave|Light cycling
e_stretch|Mobilidade ativa|Movilidad activa|Active mobility
dm_renal|Renal (K, P e Na controlados)|Renal (K, P y Na controlados)|Renal (K, P and Na controlled)
dm_hta|Hipertensão (sódio reduzido)|Hipertensión (sodio reducido)|Hypertension (low sodium)
dm_sarc|Sarcopenia (proteína alta)|Sarcopenia (proteína alta)|Sarcopenia (high protein)
dm_resp|Respiratória (calórica)|Respiratoria (calórica)|Respiratory (energy-dense)
dm_sport|Esporte (energia e proteína)|Deporte (energía y proteína)|Sport (energy and protein)
d_model|Modelo terapêutico instituído|Modelo terapéutico instituido|Therapeutic model in place
d_by|Definido por|Definido por|Set by
d_sn|Lanche|Merienda|Snack
d_sup|Ceia|Cena ligera|Late snack
d_sug|Sugerir cardápio|Sugerir menú|Suggest menu
d_clr|Limpar|Limpiar|Clear
d_pal|Toque em um alimento para adicioná-lo à refeição selecionada.|Toca un alimento para añadirlo a la comida seleccionada.|Tap a food to add it to the selected meal.
d_prot|Proteína|Proteína|Protein
d_na|Sódio|Sodio|Sodium
d_kc|Calorias|Calorías|Calories
d_over|acima do limite|sobre el límite|over limit
d_note|Valores nutricionais aproximados, só para demonstração. O plano deve ser definido e revisado por médico ou nutricionista.|Valores nutricionales aproximados, solo para demostración. El plan debe ser definido y revisado por médico o nutricionista.|Approximate nutrition values for demonstration only. The plan must be set and reviewed by a physician or dietitian.
d_ate|Comi|Comí|I ate it
d_menu|Cardápio de hoje|Menú de hoy|Today’s menu
d_adh|Cumprimento do dia|Cumplimiento del día|Day compliance
f_chicken|Frango|Pollo|Chicken
f_fish|Peixe|Pescado|Fish
f_beans|Feijão|Frijoles|Beans
f_oats|Aveia|Avena|Oats
f_milk|Leite|Leche|Milk
f_bread|Pão|Pan|Bread
f_carrot|Cenoura|Zanahoria|Carrot
f_pear|Pera|Pera|Pear
f_yogurt|Iogurte|Yogur|Yogurt
f_cauli|Couve-flor|Coliflor|Cauliflower
f_oil|Azeite|Aceite de oliva|Olive oil
f_pasta|Macarrão|Pasta|Pasta
home|Início|Inicio|Home
hello|Olá|Hola|Hello
hometip|Toque em um ícone para começar. Ctrl+K busca qualquer tela, paciente ou projeto.|Toca un icono para empezar. Ctrl+K busca cualquier pantalla, paciente o proyecto.|Tap an icon to start. Ctrl+K searches any screen, patient or project.
search|Buscar|Buscar|Search
srv|Servidor|Servidor|Server
d_apply|Aplicar sugestão|Aplicar sugerencia|Apply suggestion
tip_cli|Pacientes, fichas e grafos|Pacientes, fichas y grafos|Patients, files and graphs
tip_trn|Propostas de treino avaliadas|Propuestas de entrenamiento evaluadas|Evaluated training proposals
tip_diet|Cardápio e metas da dieta|Menú y metas de la dieta|Menu and diet targets
tip_lab|Projetos e escrita científica|Proyectos y escritura científica|Projects and scientific writing
tip_net|Mural, enquetes e stories|Muro, encuestas y stories|Feed, polls and stories
tip_care|Visões multiprofissionais|Vistas multiprofesionales|Multiprofessional views
tip_pac|Treino, cardápio e diário de hoje|Entrenamiento, menú y diario de hoy|Today’s training, menu and diary
tip_mag|Notícias e artigos|Noticias y artículos|News and articles
a_title|Acessos e equipe|Accesos y equipo|Access and team
a_pat|Conta do paciente|Cuenta del paciente|Patient account
a_cui|Conta do cuidador|Cuenta del cuidador|Caregiver account
a_acc|Criar acesso|Crear acceso|Create access
a_tmp|Senha provisória (exibida uma vez)|Contraseña provisional (se muestra una vez)|Temporary password (shown once)
a_linked|Conta existente vinculada a este paciente.|Cuenta existente vinculada a este paciente.|Existing account linked to this patient.
a_team|Equipe do paciente|Equipo del paciente|Patient team
a_med|Médico|Médico|Physician
a_nut|Nutricionista|Nutricionista|Dietitian
a_fis|Fisioterapeuta|Fisioterapeuta|Physiotherapist
a_note|O paciente e o cuidador só veem o próprio cadastro; cada profissional vê os pacientes que acompanha ou em que está na equipe. O médico define tudo, o nutricionista a dieta e o fisioterapeuta o treino.|El paciente y el cuidador solo ven su propio registro; cada profesional ve los pacientes que sigue o en cuyo equipo está. El médico define todo, el nutricionista la dieta y el fisioterapeuta el entrenamiento.|Patients and caregivers only see their own record; each professional sees the patients they follow or are on the team of. The physician sets everything, the dietitian the diet and the physiotherapist the training.
p_ro_diet|Somente o nutricionista ou o médico define a dieta. Você acompanha o cardápio.|Solo el nutricionista o el médico define la dieta. Tú sigues el menú.|Only the dietitian or the physician sets the diet. You can follow the menu.
p_ro_trn|Somente o fisioterapeuta ou o médico define o treino.|Solo el fisioterapeuta o el médico define el entrenamiento.|Only the physiotherapist or the physician sets the training.
srvurl|Endereço do servidor (https://…)|Dirección del servidor (https://…)|Server address (https://…)
noserver|Sem conexão com o servidor. Verifique o endereço e a internet.|Sin conexión con el servidor. Verifica la dirección e internet.|No connection to the server. Check the address and your internet.
r_title|Lembretes|Recordatorios|Reminders
r_train|Hora do treino|Hora del entrenamiento|Time to train
r_meal|Hora da refeição|Hora de la comida|Mealtime
r_med|Medicação|Medicación|Medication
r_on|Ativar lembretes|Activar recordatorios|Turn on reminders
r_test|Testar em 5 s|Probar en 5 s|Test in 5 s
r_testwait|A notificação de teste chega em 5 segundos.|La notificación de prueba llega en 5 segundos.|The test notification arrives in 5 seconds.
r_testmsg|Os lembretes estão funcionando.|Los recordatorios están funcionando.|Reminders are working.
r_count|{n} lembretes agendados|{n} recordatorios programados|{n} reminders scheduled
r_denied|Permissão de notificações negada ou indisponível.|Permiso de notificaciones denegado o no disponible.|Notification permission denied or unavailable.
r_time|Horário do treino|Hora del entrenamiento|Training time
r_note|Os lembretes são locais (funcionam sem internet) e seguem o treino, o cardápio e as medicações do seu plano.|Los recordatorios son locales (funcionan sin internet) y siguen el entrenamiento, el menú y las medicaciones de tu plan.|Reminders are local (they work offline) and follow the training, menu and medications of your plan.
games|Jogos|Juegos|Games
tip_games|Jogos terapêuticos e desempenho|Juegos terapéuticos y desempeño|Therapeutic games and performance
gm_cat|Catálogo|Catálogo|Catalog
gm_asg|Em tratamento|En tratamiento|In treatment
gm_tk|Melhorias|Mejoras|Improvements
gm_rec|Indicado|Indicado|Recommended
gm_act|Ativar para|Activar para|Activate for
gm_active|Ativo|Activo|Active
gm_by|Solicitado por|Solicitado por|Requested by
gm_sessions|sessões|sesiones|sessions
gm_metrics|Desempenho (★ = relevante para a especialidade solicitante)|Desempeño (★ = relevante para la especialidad solicitante)|Performance (★ = relevant to the requesting specialty)
gm_goal|meta|meta|goal
gm_nosess|Ainda sem sessões.|Aún sin sesiones.|No sessions yet.
gm_params|Parâmetros (ajuste do método)|Parámetros (ajuste del método)|Parameters (method adjustment)
gm_sug|Sugestões pelos critérios da especialidade|Sugerencias según los criterios de la especialidad|Suggestions by specialty criteria
gm_apply|Aplicar|Aplicar|Apply
gm_ignore|Ignorar|Ignorar|Ignore
gm_nosug|Sem sugestões por enquanto.|Sin sugerencias por ahora.|No suggestions for now.
gm_my|Meus jogos|Mis juegos|My games
gm_play|Jogar|Jugar|Play
gm_done|Sessão registrada! Seu profissional acompanha seu desempenho.|¡Sesión registrada! Tu profesional sigue tu desempeño.|Session saved! Your professional follows your performance.
gm_empty|Nenhum jogo ativo para você ainda.|Aún no tienes juegos activos.|No active games for you yet.
gm_install|Instalar módulo (novo jogo)|Instalar módulo (nuevo juego)|Install module (new game)
gm_manifest|Arquivo manifest.json|Archivo manifest.json|manifest.json file
gm_html|Arquivo do jogo (index.html)|Archivo del juego (index.html)|Game file (index.html)
gm_instbtn|Instalar|Instalar|Install
gm_instok|Módulo instalado.|Módulo instalado.|Module installed.
gm_insterr|Módulo inválido:|Módulo inválido:|Invalid module:
gm_sand|Os módulos rodam isolados (sem rede nem acesso aos dados do portal) e só enviam as métricas declaradas no manifesto.|Los módulos se ejecutan aislados (sin red ni acceso a los datos del portal) y solo envían las métricas declaradas en el manifiesto.|Modules run isolated (no network or portal data access) and only send the metrics declared in the manifest.
tk_title|Título do ticket|Título del ticket|Ticket title
tk_desc|Descreva a necessidade, o critério da especialidade e o resultado esperado|Describe la necesidad, el criterio de la especialidad y el resultado esperado|Describe the need, the specialty criterion and the expected outcome
tk_bug|Problema|Problema|Issue
tk_idea|Ideia|Idea|Idea
tk_newg|Novo jogo|Nuevo juego|New game
tk_adj|Ajuste do método|Ajuste del método|Method adjustment
tk_low|Baixa|Baja|Low
tk_mid|Média|Media|Medium
tk_high|Alta|Alta|High
tk_s_open|Aberto|Abierto|Open
tk_s_rev|Em análise|En análisis|In review
tk_s_dev|Em desenvolvimento|En desarrollo|In development
tk_s_done|Concluído|Concluido|Done
tk_link|Vincular ao paciente ativo (só pseudônimo)|Vincular al paciente activo (solo seudónimo)|Link to the active patient (pseudonym only)
tk_send|Enviar ticket|Enviar ticket|Submit ticket
tk_comment|Comentar|Comentar|Comment
tk_general|Geral|General|General
gm_pend|Módulos aguardando revisão (duas chaves)|Módulos pendientes de revisión (doble llave)|Modules awaiting review (two keys)
gm_pend1|Pendente|Pendiente|Pending
gm_rejected|Rejeitado|Rechazado|Rejected
gm_prev|Pré-visualizar (não grava sessão)|Previsualizar (no guarda sesión)|Preview (no session saved)
gm_approve|Aprovar|Aprobar|Approve
gm_reject|Rejeitar|Rechazar|Reject
gm_reason|Motivo da rejeição (mín. 5 caracteres)|Motivo del rechazo (mín. 5 caracteres)|Rejection reason (min. 5 characters)
gm_twokey|Quem instalou o módulo não pode aprová-lo: peça a outro revisor (médico ou gestor).|Quien instaló el módulo no puede aprobarlo: pide a otro revisor (médico o gestor).|Whoever installed the module cannot approve it: ask another reviewer (physician or manager).
gm_sent|Módulo enviado para revisão. Só entra no catálogo depois de aprovado.|Módulo enviado a revisión. Solo entra en el catálogo tras ser aprobado.|Module sent for review. It only enters the catalog once approved.
gm_hash|Impressão digital (SHA-256)|Huella digital (SHA-256)|Fingerprint (SHA-256)
gm_find|Análise estática do código|Análisis estático del código|Static code analysis
gm_nofind|Nenhum risco detectado|Ningún riesgo detectado|No risk detected
gm_by_inst|Instalado por|Instalado por|Installed by`;
