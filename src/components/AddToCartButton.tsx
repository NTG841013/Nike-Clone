"use client";

import React, { useState } from "react";
import { ShoppingBag } from "lucide-react";
import { addCartItem } from "@/lib/actions/cart";
import { useCartStore } from "@/store/cart.store";

interface AddToCartButtonProps {
    productVariantId: string | null;
    disabled?: boolean;
    className?: string;
}

export default function AddToCartButton({
                                            productVariantId,
                                            disabled = false,
                                            className = ""
                                        }: AddToCartButtonProps) {
    const [isAdding, setIsAdding] = useState(false);
    const { incrementCount } = useCartStore();

    const handleAddToCart = async () => {
        if (!productVariantId || isAdding) return;

        setIsAdding(true);

        try {
            const result = await addCartItem(productVariantId, 1);

            if (result.success) {
                incrementCount(1);

                // Show success feedback
                const btn = document.activeElement as HTMLButtonElement;
                if (btn) {
                    const originalText = btn.textContent;
                    btn.textContent = "Added to Cart!";
                    btn.classList.add("bg-[--color-green]");

                    setTimeout(() => {
                        if (btn) {
                            btn.textContent = originalText;
                            btn.classList.remove("bg-[--color-green]");
                        }
                    }, 2000);
                }
            } else {
                alert(result.message || "Failed to add item to cart");
            }
        } catch (error) {
            console.error("Add to cart error:", error);
            alert("An error occurred. Please try again.");
        } finally {
            setIsAdding(false);
        }
    };

    return (
        <button
            onClick={handleAddToCart}
            disabled={disabled || isAdding || !productVariantId}
            className={`flex items-center justify-center gap-2 rounded-full bg-dark-900 px-6 py-4 text-body-medium text-light-100 transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-dark-500] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        >
            <ShoppingBag className="h-5 w-5" />
            {isAdding ? "Adding..." : "Add to Bag"}
        </button>
    );
}