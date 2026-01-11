-- Migration: Add Stripe tables
-- Run this to add the new tables to your database

-- Stripe Customers table
CREATE TABLE IF NOT EXISTS stripe_customers (
                                                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    stripe_customer_id TEXT NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    );

-- Stripe Payment Methods table
CREATE TABLE IF NOT EXISTS stripe_payment_methods (
                                                      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    stripe_payment_method_id TEXT NOT NULL UNIQUE,
    brand TEXT NOT NULL,
    last4 TEXT NOT NULL,
    exp_month TEXT NOT NULL,
    exp_year TEXT NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP DEFAULT NOW() NOT NULL
    );

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_stripe_customers_user_id ON stripe_customers(user_id);
CREATE INDEX IF NOT EXISTS idx_stripe_payment_methods_user_id ON stripe_payment_methods(user_id);
CREATE INDEX IF NOT EXISTS idx_stripe_payment_methods_stripe_id ON stripe_payment_methods(stripe_payment_method_id);

-- Comments for documentation
COMMENT ON TABLE stripe_customers IS 'Links users to their Stripe customer IDs';
COMMENT ON TABLE stripe_payment_methods IS 'Stores payment method metadata (NOT full card details - those are in Stripe)';
COMMENT ON COLUMN stripe_payment_methods.stripe_payment_method_id IS 'Reference to Stripe PaymentMethod object';
COMMENT ON COLUMN stripe_payment_methods.last4 IS 'Last 4 digits of card - safe to store';