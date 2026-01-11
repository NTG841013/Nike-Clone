"use client";

import React, { useState } from "react";
import { Heart } from "lucide-react";
import { addToWishlist, removeFromWishlist, getWishlistId } from "@/lib/actions/wishlist";
import { useRouter } from "next/navigation";

interface WishlistButtonProps {
    productId: string;
    userId: string | null;
    initialIsInWishlist?: boolean;
    className?: string;
}

export default function WishlistButton({
                                           productId,
                                           userId,
                                           initialIsInWishlist = false,
                                           className = "",
                                       }: WishlistButtonProps) {
    const [isInWishlist, setIsInWishlist] = useState(initialIsInWishlist);
    const [isProcessing, setIsProcessing] = useState(false);
    const router = useRouter();

    const handleToggle = async () => {
        if (!userId) {
            router.push("/sign-in?redirect=/products/" + productId);
            return;
        }

        if (isProcessing) return;

        setIsProcessing(true);

        try {
            if (isInWishlist) {
                // Get wishlist ID and remove
                const wishlistId = await getWishlistId(userId, productId);
                if (wishlistId) {
                    const result = await removeFromWishlist(wishlistId);
                    if (result.success) {
                        setIsInWishlist(false);
                    }
                }
            } else {
                const result = await addToWishlist(userId, productId);
                if (result.success) {
                    setIsInWishlist(true);
                } else {
                    if (result.message !== "Already in wishlist") {
                        alert(result.message || "Failed to add to wishlist");
                    }
                }
            }
        } catch (error) {
            console.error("Wishlist error:", error);
            alert("An error occurred. Please try again.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <button
            onClick={handleToggle}
            disabled={isProcessing}
            className={`flex items-center justify-center gap-2 rounded-full border border-light-300 px-6 py-4 text-body-medium text-dark-900 transition hover:border-dark-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-dark-500] disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
        >
            <Heart className={`h-5 w-5 ${isInWishlist ? "fill-dark-900" : ""}`} />
            {isInWishlist ? "Favorited" : "Favorite"}
        </button>
    );
}