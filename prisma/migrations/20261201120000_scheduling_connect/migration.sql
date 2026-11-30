CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'BUSINESS_OWNER', 'CUSTOMER');

CREATE TYPE "AppointmentStatus" AS ENUM ('PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED');

CREATE TYPE "PaymentStatus" AS ENUM (
  'PENDING',
  'PAID',
  'FAILED',
  'REFUND_PENDING',
  'REFUND_FAILED',
  'REFUNDED'
);

ALTER TABLE "Company"
  ADD COLUMN "slug" VARCHAR(160),
  ADD COLUMN "stripeAccountId" VARCHAR(255),
  ADD COLUMN "timeZone" VARCHAR(64) NOT NULL DEFAULT 'America/Sao_Paulo';

UPDATE "Company"
SET "slug" = CONCAT('empresa-', "id")
WHERE "slug" IS NULL;

ALTER TABLE "Company"
  ALTER COLUMN "slug" SET NOT NULL;

ALTER TABLE "User"
  ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'BUSINESS_OWNER',
  ALTER COLUMN "passwordHash" DROP NOT NULL,
  ALTER COLUMN "termsAcceptedAt" DROP NOT NULL,
  ALTER COLUMN "companyId" DROP NOT NULL;

CREATE TABLE "Service" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "description" VARCHAR(500),
  "durationMinutes" INTEGER NOT NULL,
  "priceCents" INTEGER NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Professional" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "name" VARCHAR(120) NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Professional_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "WorkingHours" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "professionalId" TEXT NOT NULL,
  "dayOfWeek" INTEGER NOT NULL,
  "openMinute" INTEGER NOT NULL,
  "closeMinute" INTEGER NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "WorkingHours_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Appointment" (
  "id" TEXT NOT NULL,
  "companyId" TEXT NOT NULL,
  "serviceId" TEXT NOT NULL,
  "professionalId" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "startsAt" TIMESTAMP(3) NOT NULL,
  "endsAt" TIMESTAMP(3) NOT NULL,
  "priceCents" INTEGER NOT NULL,
  "status" "AppointmentStatus" NOT NULL DEFAULT 'PENDING_PAYMENT',
  "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "stripeCheckoutSessionId" VARCHAR(255),
  "stripePaymentIntentId" VARCHAR(255),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Company_slug_key" ON "Company"("slug");
CREATE UNIQUE INDEX "Company_stripeAccountId_key" ON "Company"("stripeAccountId");
CREATE INDEX "User_role_createdAt_idx" ON "User"("role", "createdAt");
CREATE INDEX "Service_companyId_isActive_idx" ON "Service"("companyId", "isActive");
CREATE INDEX "Professional_companyId_isActive_idx" ON "Professional"("companyId", "isActive");
CREATE INDEX "WorkingHours_companyId_professionalId_idx"
  ON "WorkingHours"("companyId", "professionalId");
CREATE UNIQUE INDEX "WorkingHours_professionalId_dayOfWeek_key"
  ON "WorkingHours"("professionalId", "dayOfWeek");
CREATE UNIQUE INDEX "Appointment_stripeCheckoutSessionId_key"
  ON "Appointment"("stripeCheckoutSessionId");
CREATE UNIQUE INDEX "Appointment_stripePaymentIntentId_key"
  ON "Appointment"("stripePaymentIntentId");
CREATE INDEX "Appointment_companyId_startsAt_status_idx"
  ON "Appointment"("companyId", "startsAt", "status");
CREATE INDEX "Appointment_professionalId_startsAt_status_idx"
  ON "Appointment"("professionalId", "startsAt", "status");
CREATE INDEX "Appointment_customerId_startsAt_idx"
  ON "Appointment"("customerId", "startsAt");

ALTER TABLE "Service"
  ADD CONSTRAINT "Service_companyId_fkey"
  FOREIGN KEY ("companyId") REFERENCES "Company"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Professional"
  ADD CONSTRAINT "Professional_companyId_fkey"
  FOREIGN KEY ("companyId") REFERENCES "Company"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WorkingHours"
  ADD CONSTRAINT "WorkingHours_companyId_fkey"
  FOREIGN KEY ("companyId") REFERENCES "Company"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "WorkingHours"
  ADD CONSTRAINT "WorkingHours_professionalId_fkey"
  FOREIGN KEY ("professionalId") REFERENCES "Professional"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_companyId_fkey"
  FOREIGN KEY ("companyId") REFERENCES "Company"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_serviceId_fkey"
  FOREIGN KEY ("serviceId") REFERENCES "Service"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_professionalId_fkey"
  FOREIGN KEY ("professionalId") REFERENCES "Professional"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Appointment"
  ADD CONSTRAINT "Appointment_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "User"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
