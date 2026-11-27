-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('OPEN', 'IN_REVIEW', 'APPROVED', 'REJECTED', 'COMPLETED');
CREATE TYPE "ReturnReason" AS ENUM ('DAMAGED', 'WRONG_ITEM', 'SIZE_ISSUE', 'NOT_AS_DESCRIBED', 'CHANGED_MIND');
CREATE TYPE "Resolution" AS ENUM ('REFUND', 'REPLACEMENT', 'STORE_CREDIT');

-- CreateTable
CREATE TABLE "agents" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "agents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "return_requests" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "customer_name" TEXT NOT NULL,
    "customer_email" TEXT NOT NULL,
    "customer_phone" TEXT NOT NULL,
    "order_reference" TEXT NOT NULL,
    "item_name" TEXT NOT NULL,
    "item_sku" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "reason" "ReturnReason" NOT NULL,
    "status" "RequestStatus" NOT NULL DEFAULT 'OPEN',
    "resolution" "Resolution",
    "refund_amount" DECIMAL(10,2),
    "deleted_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by_id" TEXT NOT NULL,
    CONSTRAINT "return_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "notes" (
    "id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "return_request_id" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    CONSTRAINT "notes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "agents_email_key" ON "agents"("email");
CREATE UNIQUE INDEX "return_requests_reference_key" ON "return_requests"("reference");
CREATE INDEX "return_requests_status_created_at_idx" ON "return_requests"("status", "created_at");
CREATE INDEX "return_requests_reason_created_at_idx" ON "return_requests"("reason", "created_at");
CREATE INDEX "return_requests_customer_email_order_reference_item_sku_idx" ON "return_requests"("customer_email", "order_reference", "item_sku");
CREATE INDEX "return_requests_deleted_at_idx" ON "return_requests"("deleted_at");
CREATE INDEX "notes_return_request_id_created_at_idx" ON "notes"("return_request_id", "created_at");

-- A removed Open request is still live by the assignment definition, so deleted_at is intentionally not part of this index.
CREATE UNIQUE INDEX "one_live_request_per_customer_order_item"
ON "return_requests"("customer_email", "order_reference", "item_sku")
WHERE "status" IN ('OPEN', 'IN_REVIEW', 'APPROVED');

ALTER TABLE "return_requests"
ADD CONSTRAINT "return_requests_quantity_positive" CHECK ("quantity" > 0),
ADD CONSTRAINT "return_requests_resolution_matches_refund"
CHECK (
  ("resolution" = 'REFUND' AND "refund_amount" IS NOT NULL AND "refund_amount" > 0)
  OR ("resolution" IN ('REPLACEMENT', 'STORE_CREDIT') AND "refund_amount" IS NULL)
  OR ("resolution" IS NULL AND "refund_amount" IS NULL)
);

ALTER TABLE "return_requests" ADD CONSTRAINT "return_requests_created_by_id_fkey"
FOREIGN KEY ("created_by_id") REFERENCES "agents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "notes" ADD CONSTRAINT "notes_return_request_id_fkey"
FOREIGN KEY ("return_request_id") REFERENCES "return_requests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "notes" ADD CONSTRAINT "notes_author_id_fkey"
FOREIGN KEY ("author_id") REFERENCES "agents"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
