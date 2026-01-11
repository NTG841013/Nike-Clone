import React from "react";
import { redirect } from "next/navigation";
import { getOrder, createOrder } from "@/lib/actions/orders";
import { getCurrentUser } from "@/lib/auth/actions";
import OrderSuccess from "@/components/OrderSuccess";
import { stripe } from "@/lib/stripe/client";

type SearchParams = {
    session_id?: string;
};

export default async function CheckoutSuccessPage({
                                                      searchParams,
                                                  }: {
    searchParams: Promise<SearchParams>;
}) {
    const params = await searchParams;
    const sessionId = params.session_id;

    console.log("=== CHECKOUT SUCCESS PAGE ===");
    console.log("Session ID:", sessionId);

    if (!sessionId) {
        redirect("/cart");
    }

    const user = await getCurrentUser();
    console.log("User ID:", user?.id);

    // First, verify the session with Stripe
    let session;
    try {
        session = await stripe.checkout.sessions.retrieve(sessionId);
        console.log("Stripe session retrieved:");
        console.log("- Payment status:", session.payment_status);
        console.log("- Cart ID from metadata:", session.metadata?.cartId);

        if (session.payment_status !== "paid") {
            return (
                <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="rounded-xl border border-light-300 bg-light-100 p-8 text-center">
                        <h1 className="text-heading-3 text-dark-900">Payment not completed</h1>
                        <p className="mt-2 text-body text-dark-700">
                            Your payment has not been processed yet. Please try again.
                        </p>
                    </div>
                </main>
            );
        }
    } catch (error) {
        console.error("Error retrieving session:", error);
        return (
            <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="rounded-xl border border-light-300 bg-light-100 p-8 text-center">
                    <h1 className="text-heading-3 text-dark-900">Session not found</h1>
                    <p className="mt-2 text-body text-dark-700">
                        We couldn't verify your payment session. Please contact support.
                    </p>
                </div>
            </main>
        );
    }

    // Get cart ID from session metadata
    const cartId = session.metadata?.cartId;
    console.log("Cart ID to use:", cartId);

    if (!cartId) {
        console.error("ERROR: No cart ID in session metadata!");
        return (
            <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="rounded-xl border border-light-300 bg-light-100 p-8 text-center">
                    <h1 className="text-heading-3 text-dark-900">Invalid session</h1>
                    <p className="mt-2 text-body text-dark-700">
                        Cart information not found. Please contact support.
                    </p>
                </div>
            </main>
        );
    }

    // Try to get existing order (using cart ID as order ID)
    console.log("Checking if order exists for cart ID:", cartId);
    let order = await getOrder(cartId);

    if (order) {
        console.log("Order found:", order.id);
    } else {
        console.log("No existing order found, creating new order...");
    }

    // If order doesn't exist, create it now
    if (!order) {
        console.log("Creating order from session...");
        const result = await createOrder(sessionId, user?.id);
        console.log("Create order result:", result);

        if (result.success) {
            console.log("Order created successfully, fetching order details...");
            order = await getOrder(cartId);
            if (order) {
                console.log("Order retrieved after creation:", order.id);
            } else {
                console.error("ERROR: Failed to retrieve order after creation!");
            }
        } else {
            console.error("ERROR: Failed to create order:", result.message);
        }
    }

    if (!order) {
        console.error("ERROR: No order available to display!");
        return (
            <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <div className="rounded-xl border border-light-300 bg-light-100 p-8 text-center">
                    <h1 className="text-heading-3 text-dark-900">Order processing</h1>
                    <p className="mt-2 text-body text-dark-700">
                        Your payment was successful! Your order is being processed. Please check your email for confirmation.
                    </p>
                    <p className="mt-4 text-caption text-dark-700">
                        Session ID: {sessionId}
                        <br />
                        Cart ID: {cartId}
                    </p>
                </div>
            </main>
        );
    }

    console.log("=== DISPLAYING ORDER SUCCESS ===");
    console.log("Order ID:", order.id);
    console.log("Order items count:", order.items.length);

    return (
        <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <OrderSuccess order={order} />
        </main>
    );
}