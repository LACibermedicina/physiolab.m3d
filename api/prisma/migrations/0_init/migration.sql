-- CreateEnum
CREATE TYPE "Role" AS ENUM ('FISIOTERAPEUTA_GENERALISTA', 'FISIOTERAPEUTA_ESPECIALISTA', 'MEDICO', 'NUTRICIONISTA', 'PACIENTE', 'CUIDADOR', 'GESTOR_CLINICA');

-- CreateEnum
CREATE TYPE "Especialidade" AS ENUM ('MUSCULO_ESQUELETICA', 'ESPORTIVA', 'RESPIRATORIA_UTI', 'NEURO_FUNCIONAL', 'GERONTOLOGIA', 'PELVICA', 'DERMATOFUNCIONAL', 'OUTROS');

-- CreateEnum
CREATE TYPE "StatusPaciente" AS ENUM ('TRIAGEM', 'EM_TRATAMENTO', 'ALTA', 'FALTOSO', 'ARQUIVADO');

-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "senhaHash" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "crefito" TEXT,
    "especialidades" "Especialidade"[],
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "trocarSenha" BOOLEAN NOT NULL DEFAULT false,
    "tentativasFalhas" INTEGER NOT NULL DEFAULT 0,
    "bloqueadoAte" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "especialidadePesq" TEXT NOT NULL DEFAULT 'orto',
    "nivelPesq" TEXT NOT NULL DEFAULT 'esp',
    "instituicao" TEXT,

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Paciente" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "nascimento" TIMESTAMP(3),
    "telefone" TEXT,
    "convenio" TEXT,
    "queixa" TEXT,
    "codigoCif" TEXT,
    "especialidade" "Especialidade",
    "status" "StatusPaciente" NOT NULL DEFAULT 'TRIAGEM',
    "consentimentoEm" TIMESTAMP(3),
    "historicoClinico" TEXT,
    "usuarioId" TEXT,
    "fisioterapeutaId" TEXT NOT NULL,
    "cuidadorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Paciente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AvaliacaoSOAP" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "subjetivo" TEXT NOT NULL,
    "objetivo" JSONB NOT NULL,
    "avaliacaoCif" TEXT NOT NULL,
    "planoConduta" TEXT NOT NULL,
    "dataAvaliacao" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AvaliacaoSOAP_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DadosBiometricos" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "frequenciaCardiaca" INTEGER,
    "spO2" DOUBLE PRECISION,
    "hrv" DOUBLE PRECISION,
    "pimax" DOUBLE PRECISION,
    "pemax" DOUBLE PRECISION,
    "acwrRatio" DOUBLE PRECISION,
    "fonte" TEXT NOT NULL,

    CONSTRAINT "DadosBiometricos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RotinaExercicios" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "exercicios" JSONB NOT NULL,
    "frequenciaSemanal" INTEGER NOT NULL,
    "ativa" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "RotinaExercicios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT,
    "acao" TEXT NOT NULL,
    "entidade" TEXT NOT NULL,
    "entidadeId" TEXT,
    "ip" TEXT,
    "detalhe" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CasoClinico" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "historia" TEXT NOT NULL,
    "funcionalidadeInicial" INTEGER NOT NULL DEFAULT 0,
    "objetivo" TEXT,
    "protocolo" TEXT,
    "condicao" TEXT,
    "inicio" TIMESTAMP(3) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CasoClinico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EventoClinico" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "tipo" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "funcao" INTEGER,
    "planejado" BOOLEAN NOT NULL DEFAULT false,
    "autorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EventoClinico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExameValor" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "parametro" TEXT NOT NULL,
    "valor" DOUBLE PRECISION NOT NULL,
    "unidade" TEXT,
    "data" TIMESTAMP(3) NOT NULL,
    "refMin" DOUBLE PRECISION,
    "refMax" DOUBLE PRECISION,
    "alterado" BOOLEAN NOT NULL DEFAULT false,
    "origem" TEXT NOT NULL DEFAULT 'manual',

    CONSTRAINT "ExameValor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DiaParametros" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "data" DATE NOT NULL,
    "aguaMl" INTEGER,
    "diureseMl" INTEGER,
    "suorMl" INTEGER,
    "evacuacoes" INTEGER,
    "atividadeMin" INTEGER,
    "atividadeTipo" TEXT,
    "rpe" INTEGER,
    "pesoKg" DOUBLE PRECISION,
    "alturaCm" DOUBLE PRECISION,
    "cinturaCm" DOUBLE PRECISION,
    "quadrilCm" DOUBLE PRECISION,
    "paSist" INTEGER,
    "paDiast" INTEGER,
    "fcBpm" INTEGER,
    "spo2" DOUBLE PRECISION,
    "dorEva" INTEGER,
    "extras" JSONB,
    "fonte" TEXT NOT NULL DEFAULT 'manual',

    CONSTRAINT "DiaParametros_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConsultorAcesso" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "criadoPorId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "revogadoEm" TIMESTAMP(3),
    "acessos" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ConsultorAcesso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Teleconsulta" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "criadoPorId" TEXT NOT NULL,
    "codigoHash" TEXT NOT NULL,
    "canal" TEXT NOT NULL,
    "convidado" TEXT,
    "expiraEm" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Teleconsulta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Projeto" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "area" TEXT NOT NULL,
    "etapa" INTEGER NOT NULL DEFAULT 0,
    "objetivo" TEXT,
    "protocoloId" TEXT,
    "publico" BOOLEAN NOT NULL DEFAULT true,
    "buscaColaboradores" BOOLEAN NOT NULL DEFAULT true,
    "liderId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Projeto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProjetoMembro" (
    "id" TEXT NOT NULL,
    "projetoId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "papel" TEXT NOT NULL DEFAULT 'colaborador',

    CONSTRAINT "ProjetoMembro_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Tarefa" (
    "id" TEXT NOT NULL,
    "projetoId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "feito" BOOLEAN NOT NULL DEFAULT false,
    "prazo" TIMESTAMP(3),

    CONSTRAINT "Tarefa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Protocolo" (
    "id" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "org" TEXT,
    "tier" TEXT NOT NULL,
    "escopo" TEXT NOT NULL,
    "especialidades" TEXT[],
    "niveis" TEXT[],
    "conteudo" TEXT,
    "donoId" TEXT,

    CONSTRAINT "Protocolo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Manuscrito" (
    "id" TEXT NOT NULL,
    "projetoId" TEXT NOT NULL,
    "secao" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "protocoloId" TEXT,
    "autorId" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Manuscrito_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanoTreino" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "dados" JSONB NOT NULL,
    "registros" JSONB NOT NULL DEFAULT '{}',
    "aprovadoPorId" TEXT NOT NULL,
    "aprovadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlanoTreino_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanoDieta" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "modelo" TEXT NOT NULL,
    "metas" JSONB NOT NULL,
    "cardapio" JSONB NOT NULL,
    "registros" JSONB NOT NULL DEFAULT '{}',
    "definidoPorId" TEXT NOT NULL,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanoDieta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquipePaciente" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "papel" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EquipePaciente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ModuloJogo" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "versao" TEXT NOT NULL,
    "manifesto" JSONB NOT NULL,
    "html" TEXT NOT NULL,
    "instaladoPorId" TEXT NOT NULL,
    "instaladoPorNome" TEXT NOT NULL DEFAULT '',
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "status" TEXT NOT NULL DEFAULT 'PENDENTE',
    "hashSha256" TEXT NOT NULL DEFAULT '',
    "achados" JSONB NOT NULL DEFAULT '[]',
    "revisadoPorId" TEXT,
    "revisadoPorNome" TEXT,
    "revisadoEm" TIMESTAMP(3),
    "notaRevisao" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ModuloJogo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AtribuicaoJogo" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "jogoId" TEXT NOT NULL,
    "solicitanteId" TEXT NOT NULL,
    "solicitanteNome" TEXT NOT NULL,
    "especialidade" TEXT,
    "parametros" JSONB NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AtribuicaoJogo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SessaoJogo" (
    "id" TEXT NOT NULL,
    "pacienteId" TEXT NOT NULL,
    "atribuicaoId" TEXT NOT NULL,
    "jogoId" TEXT NOT NULL,
    "metricas" JSONB NOT NULL,
    "parametros" JSONB NOT NULL,
    "duracaoS" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SessaoJogo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TicketMelhoria" (
    "id" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "autorNome" TEXT NOT NULL,
    "jogoId" TEXT,
    "pacienteId" TEXT,
    "tipo" TEXT NOT NULL,
    "prioridade" TEXT NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'ABERTO',
    "votantes" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "atualizadoEm" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TicketMelhoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ComentarioTicket" (
    "id" TEXT NOT NULL,
    "ticketId" TEXT NOT NULL,
    "autorId" TEXT NOT NULL,
    "autorNome" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ComentarioTicket_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_email_key" ON "Usuario"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Paciente_usuarioId_key" ON "Paciente"("usuarioId");

-- CreateIndex
CREATE INDEX "Paciente_fisioterapeutaId_idx" ON "Paciente"("fisioterapeutaId");

-- CreateIndex
CREATE INDEX "AvaliacaoSOAP_pacienteId_idx" ON "AvaliacaoSOAP"("pacienteId");

-- CreateIndex
CREATE INDEX "DadosBiometricos_pacienteId_timestamp_idx" ON "DadosBiometricos"("pacienteId", "timestamp");

-- CreateIndex
CREATE INDEX "AuditLog_entidade_entidadeId_idx" ON "AuditLog"("entidade", "entidadeId");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "CasoClinico_pacienteId_key" ON "CasoClinico"("pacienteId");

-- CreateIndex
CREATE INDEX "EventoClinico_pacienteId_data_idx" ON "EventoClinico"("pacienteId", "data");

-- CreateIndex
CREATE INDEX "ExameValor_pacienteId_parametro_data_idx" ON "ExameValor"("pacienteId", "parametro", "data");

-- CreateIndex
CREATE UNIQUE INDEX "DiaParametros_pacienteId_data_key" ON "DiaParametros"("pacienteId", "data");

-- CreateIndex
CREATE UNIQUE INDEX "ConsultorAcesso_tokenHash_key" ON "ConsultorAcesso"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "Teleconsulta_codigoHash_key" ON "Teleconsulta"("codigoHash");

-- CreateIndex
CREATE UNIQUE INDEX "ProjetoMembro_projetoId_usuarioId_key" ON "ProjetoMembro"("projetoId", "usuarioId");

-- CreateIndex
CREATE UNIQUE INDEX "Manuscrito_projetoId_secao_key" ON "Manuscrito"("projetoId", "secao");

-- CreateIndex
CREATE UNIQUE INDEX "PlanoTreino_pacienteId_key" ON "PlanoTreino"("pacienteId");

-- CreateIndex
CREATE UNIQUE INDEX "PlanoDieta_pacienteId_key" ON "PlanoDieta"("pacienteId");

-- CreateIndex
CREATE UNIQUE INDEX "EquipePaciente_pacienteId_usuarioId_key" ON "EquipePaciente"("pacienteId", "usuarioId");

-- CreateIndex
CREATE INDEX "AtribuicaoJogo_pacienteId_idx" ON "AtribuicaoJogo"("pacienteId");

-- CreateIndex
CREATE INDEX "SessaoJogo_atribuicaoId_createdAt_idx" ON "SessaoJogo"("atribuicaoId", "createdAt");

-- AddForeignKey
ALTER TABLE "Paciente" ADD CONSTRAINT "Paciente_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paciente" ADD CONSTRAINT "Paciente_fisioterapeutaId_fkey" FOREIGN KEY ("fisioterapeutaId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Paciente" ADD CONSTRAINT "Paciente_cuidadorId_fkey" FOREIGN KEY ("cuidadorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvaliacaoSOAP" ADD CONSTRAINT "AvaliacaoSOAP_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvaliacaoSOAP" ADD CONSTRAINT "AvaliacaoSOAP_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DadosBiometricos" ADD CONSTRAINT "DadosBiometricos_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RotinaExercicios" ADD CONSTRAINT "RotinaExercicios_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CasoClinico" ADD CONSTRAINT "CasoClinico_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EventoClinico" ADD CONSTRAINT "EventoClinico_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExameValor" ADD CONSTRAINT "ExameValor_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DiaParametros" ADD CONSTRAINT "DiaParametros_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsultorAcesso" ADD CONSTRAINT "ConsultorAcesso_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Teleconsulta" ADD CONSTRAINT "Teleconsulta_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Projeto" ADD CONSTRAINT "Projeto_liderId_fkey" FOREIGN KEY ("liderId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjetoMembro" ADD CONSTRAINT "ProjetoMembro_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "Projeto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProjetoMembro" ADD CONSTRAINT "ProjetoMembro_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Tarefa" ADD CONSTRAINT "Tarefa_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "Projeto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Protocolo" ADD CONSTRAINT "Protocolo_donoId_fkey" FOREIGN KEY ("donoId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manuscrito" ADD CONSTRAINT "Manuscrito_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "Projeto"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanoTreino" ADD CONSTRAINT "PlanoTreino_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanoDieta" ADD CONSTRAINT "PlanoDieta_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipePaciente" ADD CONSTRAINT "EquipePaciente_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipePaciente" ADD CONSTRAINT "EquipePaciente_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AtribuicaoJogo" ADD CONSTRAINT "AtribuicaoJogo_pacienteId_fkey" FOREIGN KEY ("pacienteId") REFERENCES "Paciente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SessaoJogo" ADD CONSTRAINT "SessaoJogo_atribuicaoId_fkey" FOREIGN KEY ("atribuicaoId") REFERENCES "AtribuicaoJogo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ComentarioTicket" ADD CONSTRAINT "ComentarioTicket_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "TicketMelhoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

