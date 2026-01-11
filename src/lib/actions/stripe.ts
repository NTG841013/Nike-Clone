"use server";

import { stripe } from "@/lib/stripe/client";
import { db } from "@/lib/db";
import { stripeCustomers, stripePaymentMethods } from "@/lib/db/schema/stripe";
import { users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

/**
 * Get or create a Stripe customer for a user
 */
export async function getOrCreateStripeCustomer(userId: string) {
    try {
        // Check if customer already exists
        const existingCustomer = await db
            .select()
            .from(stripeCustomers)
            .where(eq(stripeCustomers.userId, userId))
            .limit(1);

        if (existingCustomer.length > 0) {
            return {
                success: true,
                customerId: existingCustomer[0].stripeCustomerId,
            };
        }

        // Get user email
        const user = await db
            .select({ email: users.email, name: users.name })
            .from(users)
            .where(eq(users.id, userId))
            .limit(1);

        if (!user.length) {
            return { success: false, message: "User not found" };
        }

        // Create Stripe customer
        const customer = await stripe.customers.create({
            email: user[0].email,
            name: user[0].name || undefined,
            metadata: {
                userId,
            },
        });

        // Save to database
        await db.insert(stripeCustomers).values({
            userId,
            stripeCustomerId: customer.id,
        });

        return {
            success: true,
            customerId: customer.id,
        };
    } catch (error) {
        console.error("Error creating Stripe customer:", error);
        return {
            success: false,
            message: "Failed to create customer",
        };
    }
}

/**
 * Get all saved payment methods for a user
 */
export async function getUserPaymentMethods(userId: string) {
    try {
        const paymentMethods = await db
            .select()
            .from(stripePaymentMethods)
            .where(eq(stripePaymentMethods.userId, userId))
            .orderBy(stripePaymentMethods.isDefault, stripePaymentMethods.createdAt);

        return paymentMethods.map((pm) => ({
            id: pm.id,
            stripePaymentMethodId: pm.stripePaymentMethodId,
            brand: pm.brand,
            last4: pm.last4,
            expiry: `${pm.expMonth}/${pm.expYear}`,
            isDefault: pm.isDefault,
        }));
    } catch (error) {
        console.error("Error fetching payment methods:", error);
        return [];
    }
}

/**
 * Attach a payment method to a customer and save to database
 */
export async function attachPaymentMethod(
    userId: string,
    paymentMethodId: string,
    setAsDefault: boolean = false
) {
    try {
        // Get or create Stripe customer
        const customerResult = await getOrCreateStripeCustomer(userId);
        if (!customerResult.success) {
            return { success: false, message: customerResult.message };
        }

        // Attach payment method to customer in Stripe
        const paymentMethod = await stripe.paymentMethods.attach(paymentMethodId, {
            customer: customerResult.customerId,
        });

        // If setting as default, update in Stripe
        if (setAsDefault) {
            await stripe.customers.update(customerResult.customerId, {
                invoice_settings: {
                    default_payment_method: paymentMethodId,
                },
            });

            // Unset other defaults
            await db
                .update(stripePaymentMethods)
                .set({ isDefault: false })
                .where(eq(stripePaymentMethods.userId, userId));
        }

        // Save to database
        await db.insert(stripePaymentMethods).values({
            userId,
            stripePaymentMethodId: paymentMethod.id,
            brand: paymentMethod.card?.brand || "unknown",
            last4: paymentMethod.card?.last4 || "0000",
            expMonth: String(paymentMethod.card?.exp_month || "01"),
            expYear: String(paymentMethod.card?.exp_year || "2030"),
            isDefault: setAsDefault,
        });

        revalidatePath("/account");

        return {
            success: true,
            paymentMethodId: paymentMethod.id,
        };
    } catch (error: any) {
        console.error("Error attaching payment method:", error);
        return {
            success: false,
            message: error.message || "Failed to save payment method",
        };
    }
}

/**
 * Remove a payment method
 */
export async function removePaymentMethod(
    userId: string,
    paymentMethodId: string
) {
    try {
        // Verify ownership
        const paymentMethod = await db
            .select()
            .from(stripePaymentMethods)
            .where(
                and(
                    eq(stripePaymentMethods.userId, userId),
                    eq(stripePaymentMethods.stripePaymentMethodId, paymentMethodId)
                )
            )
            .limit(1);

        if (!paymentMethod.length) {
            return { success: false, message: "Payment method not found" };
        }

        // Detach from Stripe
        await stripe.paymentMethods.detach(paymentMethodId);

        // Remove from database
        await db
            .delete(stripePaymentMethods)
            .where(
                and(
                    eq(stripePaymentMethods.userId, userId),
                    eq(stripePaymentMethods.stripePaymentMethodId, paymentMethodId)
                )
            );

        revalidatePath("/account");

        return { success: true };
    } catch (error: any) {
        console.error("Error removing payment method:", error);
        return {
            success: false,
            message: error.message || "Failed to remove payment method",
        };
    }
}

/**
 * Set a payment method as default
 */
export async function setDefaultPaymentMethod(
    userId: string,
    paymentMethodId: string
) {
    try {
        // Get customer
        const customerData = await db
            .select()
            .from(stripeCustomers)
            .where(eq(stripeCustomers.userId, userId))
            .limit(1);

        if (!customerData.length) {
            return { success: false, message: "Customer not found" };
        }

        // Update in Stripe
        await stripe.customers.update(customerData[0].stripeCustomerId, {
            invoice_settings: {
                default_payment_method: paymentMethodId,
            },
        });

        // Update in database - unset all defaults
        await db
            .update(stripePaymentMethods)
            .set({ isDefault: false })
            .where(eq(stripePaymentMethods.userId, userId));

        // Set new default
        await db
            .update(stripePaymentMethods)
            .set({ isDefault: true })
            .where(
                and(
                    eq(stripePaymentMethods.userId, userId),
                    eq(stripePaymentMethods.stripePaymentMethodId, paymentMethodId)
                )
            );

        revalidatePath("/account");

        return { success: true };
    } catch (error: any) {
        console.error("Error setting default payment method:", error);
        return {
            success: false,
            message: error.message || "Failed to set default payment method",
        };
    }
}

/**
 * Create a Setup Intent for adding a new card
 */
export async function createSetupIntent(userId: string) {
    try {
        const customerResult = await getOrCreateStripeCustomer(userId);
        if (!customerResult.success) {
            return { success: false, message: customerResult.message };
        }

        const setupIntent = await stripe.setupIntents.create({
            customer: customerResult.customerId,
            payment_method_types: ["card"],
        });

        return {
            success: true,
            clientSecret: setupIntent.client_secret,
        };
    } catch (error: any) {
        console.error("Error creating setup intent:", error);
        return {
            success: false,
            message: error.message || "Failed to create setup intent",
        };
    }
}