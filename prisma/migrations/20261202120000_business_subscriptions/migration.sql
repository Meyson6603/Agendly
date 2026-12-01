-- CreateEnum
CREATE TYPE "BusinessPlan" AS ENUM ('SOLO', 'TEAM', 'STUDIO');

-- CreateEnum
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'PAST_DUE', 'CANCELED', 'UNPAID', 'INCOMPLETE', 'INCOMPLETE_EXPIRED', 'PAUSED', 'TRIALING');

-- CreateEnum
CREATE TYPE "BusinessSignupStatus" AS ENUM ('PENDING', 'PROVISIONED', 'CANCELED');

-- AlterTable
ALTER TABLE "Company" ADD COLUMN "businessPlan" "BusinessPlan" NOT NULL DEFAULT 'SOLO',
ADD COLUMN "stripeCustomerId" VARCHAR(255),
ADD COLUMN "stripeSubscriptionId" VARCHAR(255),
ADD COLUMN "subscriptionStatus" "SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE';

-- CreateTable
CREATE TABLE "BusinessSignup" (
    "id" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "companyId" TEXT,
    "companyName" VARCHAR(120) NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "category" "CompanyCategory" NOT NULL,
    "plan" "BusinessPlan" NOT NULL,
    "status" "BusinessSignupStatus" NOT NULL DEFAULT 'PENDING',
    "stripeCheckoutSessionId" VARCHAR(255),
    "stripeSubscriptionId" VARCHAR(255),
    "stripeCustomerId" VARCHAR(255),
    "checkoutAttemptId" VARCHAR(36),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessSignup_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSignup_ownerUserId_key" ON "BusinessSignup"("ownerUserId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSignup_companyId_key" ON "BusinessSignup"("companyId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSignup_slug_key" ON "BusinessSignup"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSignup_stripeCheckoutSessionId_key" ON "BusinessSignup"("stripeCheckoutSessionId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSignup_stripeSubscriptionId_key" ON "BusinessSignup"("stripeSubscriptionId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSignup_stripeCustomerId_key" ON "BusinessSignup"("stripeCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessSignup_checkoutAttemptId_key" ON "BusinessSignup"("checkoutAttemptId");

-- CreateIndex
CREATE INDEX "BusinessSignup_status_createdAt_idx" ON "BusinessSignup"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Company_stripeCustomerId_key" ON "Company"("stripeCustomerId");

-- CreateIndex
CREATE UNIQUE INDEX "Company_stripeSubscriptionId_key" ON "Company"("stripeSubscriptionId");

-- AddForeignKey
ALTER TABLE "BusinessSignup" ADD CONSTRAINT "BusinessSignup_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessSignup" ADD CONSTRAINT "BusinessSignup_companyId_fkey" FOREIGN KEY ("companyId") REFERENCES "Company"("id") ON DELETE SET NULL ON UPDATE CASCADE;
