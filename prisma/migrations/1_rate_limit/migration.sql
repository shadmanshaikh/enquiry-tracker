-- CreateTable
CREATE TABLE "Hit" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Hit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Hit_key_createdAt_idx" ON "Hit"("key", "createdAt");
