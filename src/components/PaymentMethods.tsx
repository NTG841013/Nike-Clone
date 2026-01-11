"use client";

import { useState, useEffect } from "react";
import { CreditCard, Trash2, Plus, Check } from "lucide-react";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import AddCardForm from "./AddCardForm";
import {
    getUserPaymentMethods,
    removePaymentMethod,
    setDefaultPaymentMethod,
} from "@/lib/actions/stripe";
import React from "react";

const stripePromise = loadStripe(
    process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

interface PaymentMethod {
    id: string;
    stripePaymentMethodId: string;
    brand: string;
    last4: string;
    expiry: string;
    isDefault: boolean;
}

interface PaymentMethodsProps {
    userId: string;
    initialCards?: PaymentMethod[];
}

export default function PaymentMethods({
                                           userId,
                                           initialCards = [],
                                       }: PaymentMethodsProps) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [cards, setCards] = useState<PaymentMethod[]>(initialCards);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadPaymentMethods();
    }, []);

    async function loadPaymentMethods() {
        setLoading(true);
        const methods = await getUserPaymentMethods(userId);
        setCards(methods);
        setLoading(false);
    }

    async function handleRemoveCard(paymentMethodId: string) {
        if (!confirm("Are you sure you want to remove this card?")) return;

        setLoading(true);
        const result = await removePaymentMethod(userId, paymentMethodId);

        if (result.success) {
            await loadPaymentMethods();
        } else {
            alert(result.message || "Failed to remove card");
        }
        setLoading(false);
    }

    async function handleSetDefault(paymentMethodId: string) {
        setLoading(true);
        const result = await setDefaultPaymentMethod(userId, paymentMethodId);

        if (result.success) {
            await loadPaymentMethods();
        } else {
            alert(result.message || "Failed to set default card");
        }
        setLoading(false);
    }

    function getCardIcon(brand: string) {
        const normalized = brand.toLowerCase();
        switch (normalized) {
            case "visa":
                return "💳";
            case "mastercard":
                return "💳";
            case "amex":
                return "💳";
            default:
                return "💳";
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <h3 className="text-heading-3 text-dark-900">Payment Methods</h3>
                {!showAddForm && (
                    <button
                        onClick={() => setShowAddForm(true)}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-full bg-dark-900 px-4 py-2 text-body-medium text-light-100 transition hover:opacity-90 disabled:opacity-50"
                    >
                        <Plus className="h-4 w-4" />
                        Add Card
                    </button>
                )}
            </div>

            {/* Saved Cards */}
            {cards.length > 0 && !showAddForm && (
                <div className="grid gap-4 sm:grid-cols-2">
                    {cards.map((card) => (
                        <div
                            key={card.id}
                            className="relative rounded-xl border border-light-300 bg-gradient-to-br from-dark-900 to-dark-700 p-6 text-light-100"
                        >
                            {/* Default Badge - Repositioned to top-left */}
                            {card.isDefault && (
                                <div className="absolute left-4 top-4 flex items-center gap-1 rounded-full bg-[--color-green] px-2 py-1 text-caption text-light-100">
                                    <Check className="h-3 w-3" />
                                    Default
                                </div>
                            )}

                            {/* Delete Button - Top right, only for non-default cards */}
                            {!card.isDefault && (
                                <button
                                    onClick={() => handleRemoveCard(card.stripePaymentMethodId)}
                                    disabled={loading}
                                    className="absolute right-4 top-4 text-light-400 transition hover:text-light-100 disabled:opacity-50"
                                    aria-label="Remove card"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            )}

                            {/* Card Content - Adjust top margin if default */}
                            <div className={card.isDefault ? "mt-8" : "mt-0"}>
                                <div className="mb-4 flex items-center gap-2">
                                    <span className="text-2xl">{getCardIcon(card.brand)}</span>
                                    <span className="text-body-medium capitalize">{card.brand}</span>
                                </div>

                                <p className="mb-2 text-lead tracking-wider">
                                    •••• •••• •••• {card.last4}
                                </p>
                                <p className="text-caption text-light-400">Expires {card.expiry}</p>
                            </div>

                            {/* Set as Default Button - Only for non-default cards */}
                            {!card.isDefault && (
                                <button
                                    onClick={() => handleSetDefault(card.stripePaymentMethodId)}
                                    disabled={loading}
                                    className="mt-4 w-full rounded-lg border border-light-400 px-4 py-2 text-caption text-light-100 transition hover:bg-light-100/10 disabled:opacity-50"
                                >
                                    Set as Default
                                </button>
                            )}

                            {/* Delete button for default card - at bottom */}
                            {card.isDefault && (
                                <button
                                    onClick={() => handleRemoveCard(card.stripePaymentMethodId)}
                                    disabled={loading}
                                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-light-400 px-4 py-2 text-caption text-light-400 transition hover:bg-light-100/10 hover:text-light-100 disabled:opacity-50"
                                >
                                    <Trash2 className="h-4 w-4" />
                                    Remove Card
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Add Card Form */}
            {showAddForm && (
                <div className="rounded-xl border border-light-300 bg-light-100 p-6">
                    <Elements stripe={stripePromise}>
                        <AddCardForm
                            userId={userId}
                            onSuccess={async () => {
                                setShowAddForm(false);
                                await loadPaymentMethods();
                            }}
                            onCancel={() => setShowAddForm(false)}
                        />
                    </Elements>
                </div>
            )}

            {/* Empty State */}
            {cards.length === 0 && !showAddForm && !loading && (
                <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                    <CreditCard className="mx-auto mb-4 h-12 w-12 text-dark-500" />
                    <p className="text-lead text-dark-700">No payment methods saved</p>
                    <p className="mt-2 text-body text-dark-700">
                        Add a payment method for faster checkout
                    </p>
                </div>
            )}

            {/* Loading State */}
            {loading && cards.length === 0 && (
                <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-light-300 border-t-dark-900" />
                    <p className="mt-4 text-body text-dark-700">Loading payment methods...</p>
                </div>
            )}
        </div>
    );
}