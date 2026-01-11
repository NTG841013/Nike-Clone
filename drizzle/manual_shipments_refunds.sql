DROP TYPE IF EXISTS "public"."shipment_status" CASCADE;
CREATE TYPE "public"."shipment_status" AS ENUM(
    'pending',
    'processing',
    'shipped',
    'in_transit',
    'out_for_delivery',
    'delivered',
    'failed'
);

DROP TYPE IF EXISTS "public"."refund_status" CASCADE;
CREATE TYPE "public"."refund_status" AS ENUM(
    'pending',
    'approved',
    'rejected',
    'processing',
    'completed'
);

DROP TYPE IF EXISTS "public"."refund_reason" CASCADE;
CREATE TYPE "public"."refund_reason" AS ENUM(
    'defective',
    'wrong_item',
    'not_as_described',
    'changed_mind',
    'other'
);

-- Create tables
CREATE TABLE IF NOT EXISTS "public"."shipments" (
                                                    "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_id" uuid NOT NULL REFERENCES "public"."orders"("id") ON DELETE CASCADE,
    "tracking_number" text,
    "carrier" text,
    "status" "public"."shipment_status" NOT NULL DEFAULT 'pending',
    "estimated_delivery" timestamp,
    "actual_delivery" timestamp,
    "notes" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
    );

CREATE TABLE IF NOT EXISTS "public"."shipment_updates" (
                                                           "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "shipment_id" uuid NOT NULL REFERENCES "public"."shipments"("id") ON DELETE CASCADE,
    "status" "public"."shipment_status" NOT NULL,
    "location" text,
    "description" text,
    "timestamp" timestamp DEFAULT now() NOT NULL
    );

CREATE TABLE IF NOT EXISTS "public"."refunds" (
                                                  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    "order_id" uuid NOT NULL REFERENCES "public"."orders"("id") ON DELETE CASCADE,
    "user_id" uuid REFERENCES "public"."users"("id") ON DELETE SET NULL,
    "amount" numeric(10, 2) NOT NULL,
    "reason" "public"."refund_reason" NOT NULL,
    "description" text,
    "status" "public"."refund_status" NOT NULL DEFAULT 'pending',
    "processed_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
    );

-- Indexes
CREATE INDEX IF NOT EXISTS "shipments_order_id_idx" ON "public"."shipments"("order_id");
CREATE INDEX IF NOT EXISTS "shipment_updates_shipment_id_idx" ON "public"."shipment_updates"("shipment_id");
CREATE INDEX IF NOT EXISTS "refunds_order_id_idx" ON "public"."refunds"("order_id");
CREATE INDEX IF NOT EXISTS "refunds_user_id_idx" ON "public"."refunds"("user_id");
