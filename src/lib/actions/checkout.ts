"use server";

import { stripe } from "@/lib/stripe/client";
import { getCart } from "@/lib/actions/cart";
import { getCurrentUser } from "@/lib/auth/actions";
import { getOrCreateStripeCustomer } from "@/lib/actions/stripe";

/**
 * Create Stripe Checkout Session with saved payment methods support
 */
export async function createStripeCheckoutSession(
    useExistingCard: boolean = false
): Promise<{
    success: boolean;
    url?: string;
    message?: string;
}> {
    try {
        const user = await getCurrentUser();
        const cart = await getCart();

        if (!cart || cart.items.length === 0) {
            return { success: false, message: "Cart is empty" };
        }

        if (!process.env.NEXT_PUBLIC_APP_URL) {
            console.error("NEXT_PUBLIC_APP_URL is not set");
            return { success: false, message: "Configuration error" };
        }

        // Create line items for Stripe
        const lineItems = cart.items.map((item) => {
            const price = item.variant.salePrice
                ? Number(item.variant.salePrice)
                : Number(item.variant.price);

            let imageUrl: string | undefined = undefined;
            if (item.image) {
                if (item.image.startsWith("http")) {
                    imageUrl = item.image;
                } else {
                    imageUrl = `${process.env.NEXT_PUBLIC_APP_URL}${item.image}`;
                }
            }

            return {
                price_data: {
                    currency: "usd",
                    product_data: {
                        name: item.product.name,
                        description: `${item.product.description.substring(0, 100)}...`,
                        ...(imageUrl ? { images: [imageUrl] } : {}),
                        metadata: {
                            productId: item.product.id,
                            variantId: item.variant.id,
                            size: item.variant.size?.name || "N/A",
                            color: item.variant.color?.name || "N/A",
                        },
                    },
                    unit_amount: Math.round(price * 100),
                },
                quantity: item.quantity,
            };
        });

        // Add delivery fee
        lineItems.push({
            price_data: {
                currency: "usd",
                product_data: {
                    name: "Delivery & Handling",
                    description: "Standard shipping",
                },
                unit_amount: 200, // $2.00
            },
            quantity: 1,
        });

        // Session configuration
        const sessionConfig: any = {
            payment_method_types: ["card"],
            line_items: lineItems,
            mode: "payment",
            success_url: `${process.env.NEXT_PUBLIC_APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`,
            metadata: {
                cartId: cart.id,
                userId: user?.id || "",
            },
            billing_address_collection: "required",
            shipping_address_collection: {
                allowed_countries: ["US", "CA", "GB", "AU", "DE", "FR", "ES", "IT", "NL", "ZA"],
            },
            payment_intent_data: {
                metadata: {
                    cartId: cart.id,
                    userId: user?.id || "",
                },
            },
        };

        // If user is logged in, attach customer
        if (user) {
            const customerResult = await getOrCreateStripeCustomer(user.id);
            if (customerResult.success) {
                sessionConfig.customer = customerResult.customerId;
                sessionConfig.customer_email = undefined; // Don't set email if customer exists

                // If using existing card, allow customer to select from saved cards
                if (useExistingCard) {
                    sessionConfig.payment_method_types = ["card"];
                    sessionConfig.mode = "payment";
                }
            } else {
                sessionConfig.customer_email = user.email;
            }
        }

        // Create session
        const session = await stripe.checkout.sessions.create(sessionConfig);

        if (!session.url) {
            return { success: false, message: "Failed to create checkout session" };
        }

        return { success: true, url: session.url };
    } catch (error) {
        console.error("Error creating Stripe checkout session:", error);

        if (error instanceof Error) {
            return { success: false, message: `Checkout error: ${error.message}` };
        }

        return { success: false, message: "Failed to create checkout session" };
    }
}

/**
 * Create Payment Intent using a saved payment method
 * For use in custom checkout flows
 */
export async function createPaymentIntentWithSavedCard(
    paymentMethodId: string
): Promise<{
    success: boolean;
    clientSecret?: string;
    message?: string;
}> {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return { success: false, message: "Unauthorized" };
        }

        const cart = await getCart();
        if (!cart || cart.items.length === 0) {
            return { success: false, message: "Cart is empty" };
        }

        // Get customer
        const customerResult = await getOrCreateStripeCustomer(user.id);
        if (!customerResult.success) {
            return { success: false, message: customerResult.message };
        }

        // Calculate total
        const total = Math.round((cart.subtotal + 2) * 100); // +$2 delivery

        // Create Payment Intent
        const paymentIntent = await stripe.paymentIntents.create({
            amount: total,
            currency: "usd",
            customer: customerResult.customerId,
            payment_method: paymentMethodId,
            off_session: false, // User is present
            confirm: false, // Don't auto-confirm, let client confirm
            metadata: {
                cartId: cart.id,
                userId: user.id,
            },
        });

        return {
            success: true,
            clientSecret: paymentIntent.client_secret || undefined,
        };
    } catch (error: any) {
        console.error("Error creating payment intent:", error);
        return {
            success: false,
            message: error.message || "Failed to create payment intent",
        };
    }
}