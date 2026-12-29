// Biblioteca de protocolos. Tiers: who (OMS) > nat (órgãos nacionais) > int (sociedades/órgãos internacionais) > com (comunidade). Os protocolos do usuário (own) têm prioridade máxima.
// Referências para conferência: confirme sempre a versão vigente na fonte oficial.
const PROTS=[
{
"id": "who-pa",
"n": "WHO Guidelines on physical activity and sedentary behaviour (2020)",
"org": "OMS/WHO",
"tier": "who",
"sc": "cl",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "who-rehab",
"n": "WHO Package of Interventions for Rehabilitation (2023)",
"org": "OMS/WHO",
"tier": "who",
"sc": "cl",
"sp": [
"*"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "who-2030",
"n": "WHO Rehabilitation 2030: Call for Action",
"org": "OMS/WHO",
"tier": "who",
"sc": "cl",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "who-icope",
"n": "WHO ICOPE: Integrated care for older people",
"org": "OMS/WHO",
"tier": "who",
"sc": "cl",
"sp": [
"geri"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "cns466",
"n": "Resolução CNS 466/2012: ética em pesquisa com seres humanos",
"org": "Conselho Nacional de Saúde (BR)",
"tier": "nat",
"sc": "eth",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "cns510",
"n": "Resolução CNS 510/2016: pesquisas em ciências humanas e sociais",
"org": "Conselho Nacional de Saúde (BR)",
"tier": "nat",
"sc": "eth",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "pbrasil",
"n": "Plataforma Brasil / Sistema CEP-CONEP",
"org": "Ministério da Saúde (BR)",
"tier": "nat",
"sc": "eth",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "guia-af",
"n": "Guia de Atividade Física para a População Brasileira",
"org": "Ministério da Saúde (BR)",
"tier": "nat",
"sc": "cl",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "coffito415",
"n": "COFFITO Res. 415/2012: registro em prontuário",
"org": "COFFITO (BR)",
"tier": "nat",
"sc": "cl",
"sp": [
"*"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "consort",
"n": "CONSORT 2010 (ensaios clínicos randomizados)",
"org": "CONSORT Group / EQUATOR",
"tier": "int",
"sc": "rct",
"sp": [
"*"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "spirit",
"n": "SPIRIT 2013 (protocolos de ensaios clínicos)",
"org": "SPIRIT / EQUATOR",
"tier": "int",
"sc": "rct",
"sp": [
"*"
],
"lv": [
"dr"
]
},
{
"id": "prisma",
"n": "PRISMA 2020 (revisões sistemáticas)",
"org": "PRISMA / EQUATOR",
"tier": "int",
"sc": "sr",
"sp": [
"*"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "grade",
"n": "GRADE (certeza da evidência)",
"org": "GRADE Working Group",
"tier": "int",
"sc": "sr",
"sp": [
"*"
],
"lv": [
"dr"
]
},
{
"id": "strobe",
"n": "STROBE (estudos observacionais)",
"org": "STROBE / EQUATOR",
"tier": "int",
"sc": "obs",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "care",
"n": "CARE (relatos de caso)",
"org": "CARE Group / EQUATOR",
"tier": "int",
"sc": "case",
"sp": [
"*"
],
"lv": [
"grad",
"esp"
]
},
{
"id": "coreq",
"n": "COREQ / SRQR (pesquisa qualitativa)",
"org": "EQUATOR Network",
"tier": "int",
"sc": "obs",
"sp": [
"*"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "tidier",
"n": "TIDieR (descrição de intervenções)",
"org": "EQUATOR Network",
"tier": "int",
"sc": "cl",
"sp": [
"*"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "pedro",
"n": "PEDro (qualidade de ensaios em fisioterapia)",
"org": "Physiotherapy Evidence Database",
"tier": "int",
"sc": "rct",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "stard",
"n": "STARD (acurácia diagnóstica)",
"org": "STARD / EQUATOR",
"tier": "int",
"sc": "obs",
"sp": [
"*"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "wp",
"n": "World Physiotherapy: posicionamentos e diretrizes",
"org": "World Physiotherapy",
"tier": "int",
"sc": "cl",
"sp": [
"*"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "atsers",
"n": "ATS/ERS Statement on Pulmonary Rehabilitation (2013)",
"org": "ATS / ERS",
"tier": "int",
"sc": "cl",
"sp": [
"resp"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "ioc-load",
"n": "IOC Consensus Statement on Load in Sport and Risk of Injury (2016)",
"org": "International Olympic Committee",
"tier": "int",
"sc": "cl",
"sp": [
"orto"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "rts-acl",
"n": "Consensus Statement on Return to Sport (2016)",
"org": "British Journal of Sports Medicine",
"tier": "int",
"sc": "cl",
"sp": [
"orto"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "falls22",
"n": "World Guidelines for Falls Prevention and Management (2022)",
"org": "Task Force on Global Guidelines for Falls",
"tier": "int",
"sc": "cl",
"sp": [
"geri"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "aha-stroke",
"n": "AHA/ASA Guidelines for Adult Stroke Rehabilitation (2016)",
"org": "American Heart / Stroke Association",
"tier": "int",
"sc": "cl",
"sp": [
"neuro"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "com-lca",
"n": "Protocolo comunitário (exemplo): reabilitação pós-LCA",
"org": "Comunidade PhysioLab",
"tier": "com",
"sc": "cl",
"sp": [
"orto"
],
"lv": [
"esp",
"dr"
]
},
{
"id": "com-adesao",
"n": "Modelo comunitário (exemplo): projeto piloto de adesão domiciliar",
"org": "Comunidade PhysioLab",
"tier": "com",
"sc": "obs",
"sp": [
"geri"
],
"lv": [
"grad",
"esp",
"dr"
]
},
{
"id": "com-tmr",
"n": "Protocolo comunitário (exemplo): treino muscular respiratório",
"org": "Comunidade PhysioLab",
"tier": "com",
"sc": "cl",
"sp": [
"resp"
],
"lv": [
"esp",
"dr"
]
}
];
