ALTER TABLE "Company"
ADD COLUMN "deactivatedAt" TIMESTAMP(3),
ADD COLUMN "anonymizedAt" TIMESTAMP(3);

UPDATE "Company"
SET "deactivatedAt" = CURRENT_TIMESTAMP
WHERE "status" = 'INACTIVE';

CREATE INDEX "Company_status_deactivatedAt_idx"
ON "Company"("status", "deactivatedAt");

ALTER TABLE "Appointment"
ALTER COLUMN "customerId" DROP NOT NULL;

ALTER TABLE "Appointment"
DROP CONSTRAINT "Appointment_customerId_fkey",
ADD CONSTRAINT "Appointment_customerId_fkey"
FOREIGN KEY ("customerId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
