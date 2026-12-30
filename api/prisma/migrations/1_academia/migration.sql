-- CreateTable
CREATE TABLE "AcademiaDoc" (
    "tipo" TEXT NOT NULL,
    "id" TEXT NOT NULL,
    "dono" TEXT,
    "dados" JSONB NOT NULL,
    "atualizadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AcademiaDoc_pkey" PRIMARY KEY ("tipo","id")
);

-- CreateIndex
CREATE INDEX "AcademiaDoc_tipo_dono_idx" ON "AcademiaDoc"("tipo", "dono");
