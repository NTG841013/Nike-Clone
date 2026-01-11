"use client";

import { useState } from "react";
import {
    useStripe,
    useElements,
    CardElement,
} from "@stripe/react-stripe-js";
import { createSetupIntent, attachPaymentMethod } from "@/lib/actions/stripe";
import React from "react";

interface AddCardFormProps {
    userId: string;
    onSuccess: () => void;
    onCancel: () => void;
}

const CARD_ELEMENT_OPTIONS = {
    style: {
        base: {
            fontSize: "16px",
            color: "#111111",
            fontFamily: '"Jost", sans-serif',
            "::placeholder": {
                color: "#aaaaaa",
            },
        },
        invalid: {
            color: "#d33918",
            iconColor: "#d33918",
        },
    },
};

export default function AddCardForm({
                                        userId,
                                        onSuccess,
                                        onCancel,
                                    }: AddCardFormProps) {
    const stripe = useStripe();
    const elements = useElements();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [setAsDefault, setSetAsDefault] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!stripe || !elements) {
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Create setup intent
            const setupResult = await createSetupIntent(userId);

            if (!setupResult.success || !setupResult.clientSecret) {
                setError(setupResult.message || "Failed to initialize payment");
                setLoading(false);
                return;
            }

            const cardElement = elements.getElement(CardElement);

            if (!cardElement) {
                setError("Card element not found");
                setLoading(false);
                return;
            }

            // Confirm the setup intent
            const { setupIntent, error: stripeError } =
                await stripe.confirmCardSetup(setupResult.clientSecret, {
                    payment_method: {
                        card: cardElement,
                    },
                });

            if (stripeError) {
                setError(stripeError.message || "Failed to add card");
                setLoading(false);
                return;
            }

            if (!setupIntent || !setupIntent.payment_method) {
                setError("Failed to add card");
                setLoading(false);
                return;
            }

            // Attach payment method to customer
            const attachResult = await attachPaymentMethod(
                userId,
                setupIntent.payment_method as string,
                setAsDefault
            );

            if (!attachResult.success) {
                setError(attachResult.message || "Failed to save card");
                setLoading(false);
                return;
            }

            // Success!
            onSuccess();
        } catch (err: any) {
            console.error("Error adding card:", err);
            setError(err.message || "An error occurred");
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <h4 className="text-body-medium text-dark-900">Add New Card</h4>

            {/* Card Element */}
            <div>
                <label className="mb-2 block text-caption text-dark-900">
                    Card Details *
                </label>
                <div className="rounded-xl border border-light-300 bg-light-200 p-4">
                    <CardElement options={CARD_ELEMENT_OPTIONS} />
                </div>
                <p className="mt-2 text-caption text-dark-700">
                    Your card details are securely processed by Stripe. We never see or store your full card number.
                </p>
            </div>

            {/* Set as Default */}
            <div className="flex items-center gap-2">
                <input
                    type="checkbox"
                    id="setAsDefault"
                    checked={setAsDefault}
                    onChange={(e) => setSetAsDefault(e.target.checked)}
                    className="h-4 w-4 accent-dark-900"
                />
                <label htmlFor="setAsDefault" className="text-body text-dark-900">
                    Set as default payment method
                </label>
            </div>

            {/* Error Message */}
            {error && (
                <div className="rounded-lg bg-red-50 p-4">
                    <p className="text-caption text-[--color-red]">{error}</p>
                </div>
            )}

            {/* Test Cards Info (only show in development) */}
            {process.env.NODE_ENV === "development" && (
                <div className="rounded-lg bg-blue-50 p-4">
                    <p className="text-caption font-medium text-blue-900">Test Mode</p>
                    <p className="mt-1 text-caption text-blue-700">
                        Use card: 4242 4242 4242 4242, any future date, any CVC
                    </p>
                </div>
            )}

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
                <button
                    type="submit"
                    disabled={loading || !stripe}
                    className="flex-1 rounded-full bg-dark-900 px-4 py-3 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading ? "Adding Card..." : "Add Card"}
                </button>
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="flex-1 rounded-full border border-light-300 px-4 py-3 text-body-medium text-dark-900 transition hover:border-dark-500 disabled:opacity-50"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}