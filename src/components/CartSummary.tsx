"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createStripeCheckoutSession } from "@/lib/actions/checkout";

interface CartSummaryProps {
    subtotal: number;
    isAuthenticated: boolean;
}

export default function CartSummary({ subtotal, isAuthenticated }: CartSummaryProps) {
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);
    const deliveryFee = 2.00;
    const total = subtotal + deliveryFee;

    const handleCheckout = async () => {
        if (!isAuthenticated) {
            router.push("/sign-in?redirect=/cart");
            return;
        }

        setIsProcessing(true);

        try {
            const result = await createStripeCheckoutSession();

            if (result.success && result.url) {
                // Redirect to Stripe checkout
                window.location.href = result.url;
            } else {
                alert(result.message || "Failed to create checkout session");
                setIsProcessing(false);
            }
        } catch (error) {
            console.error("Checkout error:", error);
            alert("An error occurred. Please try again.");
            setIsProcessing(false);
        }
    };

    return (
        <aside className="sticky top-20 h-fit rounded-xl border border-light-300 bg-light-100 p-6">
            <h2 className="mb-6 text-heading-3 text-dark-900">Summary</h2>

            <div className="space-y-4">
                <div className="flex items-center justify-between text-body text-dark-900">
                    <span>Subtotal</span>
                    <span className="text-body-medium">${subtotal.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between text-body text-dark-900">
                    <span>Estimated Delivery & Handling</span>
                    <span className="text-body-medium">${deliveryFee.toFixed(2)}</span>
                </div>

                <hr className="border-light-300" />

                <div className="flex items-center justify-between text-body-medium text-dark-900">
                    <span>Total</span>
                    <span className="text-heading-3">${total.toFixed(2)}</span>
                </div>

                <button
                    onClick={handleCheckout}
                    disabled={isProcessing}
                    className="mt-6 w-full rounded-full bg-dark-900 px-6 py-4 text-body-medium text-light-100 transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-dark-500] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isProcessing ? "Processing..." : "Proceed to Checkout"}
                </button>
            </div>
        </aside>
    );
}