import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/client";
import { createOrder } from "@/lib/actions/orders";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
    const body = await req.text();
    const signature = req.headers.get("stripe-signature");

    if (!signature) {
        console.error("Missing Stripe signature");
        return NextResponse.json(
            { error: "Missing signature" },
            { status: 400 }
        );
    }

    if (!process.env.STRIPE_WEBHOOK_SECRET) {
        console.error("STRIPE_WEBHOOK_SECRET is not configured");
        return NextResponse.json(
            { error: "Webhook secret not configured" },
            { status: 500 }
        );
    }

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        );
    } catch (error) {
        console.error("Webhook signature verification failed:", error);
        return NextResponse.json(
            { error: "Invalid signature" },
            { status: 400 }
        );
    }

    // Handle the event
    try {
        switch (event.type) {
            case "checkout.session.completed": {
                const session = event.data.object as Stripe.Checkout.Session;

                console.log("Checkout session completed:", session.id);

                // Create order in database
                const result = await createOrder(
                    session.id,
                    session.metadata?.userId || null
                );

                if (!result.success) {
                    console.error("Failed to create order:", result.message);
                    // Don't return error - order might already exist from success page
                } else {
                    console.log("Order created successfully:", result.orderId);
                }
                break;
            }

            case "checkout.session.async_payment_succeeded": {
                const session = event.data.object as Stripe.Checkout.Session;
                console.log("Async payment succeeded:", session.id);

                // Handle delayed payment success (e.g., bank transfers)
                const result = await createOrder(
                    session.id,
                    session.metadata?.userId || null
                );

                if (!result.success) {
                    console.error("Failed to create order for async payment:", result.message);
                }
                break;
            }

            case "checkout.session.async_payment_failed": {
                const session = event.data.object as Stripe.Checkout.Session;
                console.log("Async payment failed:", session.id);
                // TODO: Handle payment failure (e.g., send notification)
                break;
            }

            case "payment_intent.payment_failed": {
                const paymentIntent = event.data.object as Stripe.PaymentIntent;
                console.error("Payment failed:", paymentIntent.id, paymentIntent.last_payment_error?.message);
                // TODO: Handle payment failure
                break;
            }

            default:
                console.log(`Unhandled event type: ${event.type}`);
        }

        return NextResponse.json({ received: true });
    } catch (error) {
        console.error("Error processing webhook:", error);
        return NextResponse.json(
            { error: "Webhook processing failed" },
            { status: 500 }
        );
    }
}