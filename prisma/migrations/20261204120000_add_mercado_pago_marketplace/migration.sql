CREATE TYPE "PaymentProvider" AS ENUM ('STRIPE', 'MERCADO_PAGO');

ALTER TABLE "Company"
ADD COLUMN "mercadoPagoUserId" VARCHAR(32),
ADD COLUMN "mercadoPagoAccessTokenEncrypted" TEXT,
ADD COLUMN "mercadoPagoRefreshTokenEncrypted" TEXT,
ADD COLUMN "mercadoPagoTokenExpiresAt" TIMESTAMP(3);

CREATE UNIQUE INDEX "Company_mercadoPagoUserId_key"
ON "Company"("mercadoPagoUserId");

ALTER TABLE "Appointment"
ADD COLUMN "paymentProvider" "PaymentProvider" NOT NULL DEFAULT 'STRIPE',
ADD COLUMN "mercadoPagoPreferenceId" VARCHAR(255),
ADD COLUMN "mercadoPagoCheckoutUrl" TEXT,
ADD COLUMN "mercadoPagoPaymentId" VARCHAR(64);

CREATE UNIQUE INDEX "Appointment_mercadoPagoPreferenceId_key"
ON "Appointment"("mercadoPagoPreferenceId");

CREATE UNIQUE INDEX "Appointment_mercadoPagoPaymentId_key"
ON "Appointment"("mercadoPagoPaymentId");
