CREATE TYPE "CompanyCategory" AS ENUM (
  'BARBERSHOP',
  'BEAUTY_SALON',
  'NAIL_STUDIO',
  'ESTHETICS',
  'OTHER'
);

CREATE TYPE "CompanyStatus" AS ENUM ('ACTIVE', 'INACTIVE');

CREATE TABLE "Company" (
  "id" TEXT NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "category" "CompanyCategory" NOT NULL,
  "contactEmail" VARCHAR(254) NOT NULL,
  "phone" VARCHAR(30),
  "status" "CompanyStatus" NOT NULL DEFAULT 'ACTIVE',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Company_status_createdAt_idx"
  ON "Company"("status", "createdAt");
