-- Create shipment status enum
CREATE TYPE "public"."shipment_status" AS ENUM('pending', 'processing', 'shipped', 'in_transit', 'out_for_delivery', 'delivered', 'failed', 'returned');

-- Create refund status enum
CREATE TYPE "public"."refund_status" AS ENUM('pending', 'approved', 'processing', 'completed', 'rejected');

-- Create refund reason enum
CREATE TYPE "public"."refund_reason" AS ENUM('defective', 'wrong_item', 'not_as_described', 'changed_mind', 'damaged_shipping', 'other');

-- Create shipments table
CREATE TABLE IF NOT EXISTS "shipments" (
                                           "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "order_id" uuid NOT NULL,
    "tracking_number" text,
    "carrier" text,
    "status" "shipment_status" NOT NULL DEFAULT 'pending',
    "estimated_delivery" timestamp,
    "actual_delivery" timestamp,
    "notes" text,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
    );

-- Create shipment updates table
CREATE TABLE IF NOT EXISTS "shipment_updates" (
                                                  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "shipment_id" uuid NOT NULL,
    "update_status" "shipment_status" NOT NULL,
    "location" text,
    "description" text,
    "timestamp" timestamp DEFAULT now() NOT NULL
    );

-- Create refunds table
CREATE TABLE IF NOT EXISTS "refunds" (
                                         "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
    "order_id" uuid NOT NULL,
    "user_id" uuid,
    "amount" numeric(10, 2) NOT NULL,
    "refund_reason" "refund_reason" NOT NULL,
    "description" text,
    "status" "refund_status" NOT NULL DEFAULT 'pending',
    "processed_at" timestamp,
    "created_at" timestamp DEFAULT now() NOT NULL,
    "updated_at" timestamp DEFAULT now() NOT NULL
    );

-- Add foreign keys
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_order_id_orders_id_fk"
    FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "shipment_updates" ADD CONSTRAINT "shipment_updates_shipment_id_shipments_id_fk"
    FOREIGN KEY ("shipment_id") REFERENCES "public"."shipments"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "refunds" ADD CONSTRAINT "refunds_order_id_orders_id_fk"
    FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;

ALTER TABLE "refunds" ADD CONSTRAINT "refunds_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;

-- Create indexes for better performance
CREATE INDEX "shipments_order_id_idx" ON "shipments"("order_id");
CREATE INDEX "shipment_updates_shipment_id_idx" ON "shipment_updates"("shipment_id");
CREATE INDEX "refunds_order_id_idx" ON "refunds"("order_id");
CREATE INDEX "refunds_user_id_idx" ON "refunds"("user_id");