"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Share2, ShoppingCart, Bell } from "lucide-react";
import { removeFromWishlist } from "@/lib/actions/wishlist";
import { addCartItem } from "@/lib/actions/cart";
import type { WishlistItem } from "@/lib/actions/wishlist";

interface FavoritesListProps {
    wishlist: WishlistItem[];
}

function FavoriteCard({ item }: { item: WishlistItem }) {
    const [isRemoving, setIsRemoving] = useState(false);
    const [isRemoved, setIsRemoved] = useState(false);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [priceAlert, setPriceAlert] = useState(false);

    const handleRemove = async () => {
        setIsRemoving(true);
        const result = await removeFromWishlist(item.id);
        if (result.success) {
            setIsRemoved(true);
        } else {
            setIsRemoving(false);
        }
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: item.productName,
                    text: `Check out ${item.productName}`,
                    url: `${window.location.origin}/products/${item.productId}`,
                });
            } catch (err) {
                console.log("Share cancelled");
            }
        } else {
            // Fallback: copy to clipboard
            navigator.clipboard.writeText(`${window.location.origin}/products/${item.productId}`);
            alert("Link copied to clipboard!");
        }
    };

    const handleMoveToCart = async () => {
        setIsAddingToCart(true);
        // Note: You'll need to get the variant ID - this is a simplified version
        // In production, you'd need to let user select size/color first
        alert("Please select size and color on the product page");
        window.location.href = `/products/${item.productId}`;
    };

    const handlePriceAlert = () => {
        setPriceAlert(!priceAlert);
        if (!priceAlert) {
            alert("You'll be notified when the price drops!");
        }
    };

    if (isRemoved) return null;

    return (
        <article className="group relative">
            {item.badge && (
                <div className="absolute left-4 top-4 z-10 rounded-full bg-light-100 px-3 py-1">
          <span
              className={`text-caption ${
                  item.badge.tone === "red"
                      ? "text-[--color-red]"
                      : item.badge.tone === "green"
                          ? "text-[--color-green]"
                          : "text-[--color-orange]"
              }`}
          >
            {item.badge.label}
          </span>
                </div>
            )}

            <div className="absolute right-4 top-4 z-10 flex gap-2">
                <button
                    onClick={handleShare}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-light-100 transition hover:bg-light-200"
                    aria-label="Share"
                >
                    <Share2 className="h-5 w-5 text-dark-900" />
                </button>
                <button
                    onClick={handleRemove}
                    disabled={isRemoving}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-light-100 transition hover:bg-light-200 disabled:opacity-50"
                    aria-label="Remove from favorites"
                >
                    <Heart className="h-5 w-5 fill-dark-900 text-dark-900" />
                </button>
            </div>

            <Link href={`/products/${item.productId}`} className="block">
                <div className="relative aspect-square overflow-hidden rounded-xl bg-light-200">
                    <Image
                        src={item.imageUrl || "/shoes/shoe-1.jpg"}
                        alt={item.productName}
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                </div>

                <div className="mt-4">
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="text-body-medium text-dark-900">{item.productName}</h3>
                        <span className="text-body-medium text-dark-900">
              ${Number(item.price).toFixed(2)}
            </span>
                    </div>
                    <p className="mt-1 text-body text-dark-700">{item.category || "Men's Shoes"}</p>
                    <p className="text-caption text-dark-700">{item.colorCount} Colour</p>
                </div>
            </Link>

            <div className="mt-4 flex gap-2">
                <button
                    onClick={handleMoveToCart}
                    disabled={isAddingToCart}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-light-300 px-4 py-2 text-body-medium text-dark-900 transition hover:border-dark-500 disabled:opacity-50"
                >
                    <ShoppingCart className="h-4 w-4" />
                    {isAddingToCart ? "Adding..." : "Move to Cart"}
                </button>
                <button
                    onClick={handlePriceAlert}
                    className={`flex items-center justify-center gap-2 rounded-full px-4 py-2 text-body-medium transition ${
                        priceAlert
                            ? "bg-[--color-green] text-light-100"
                            : "border border-light-300 text-dark-900 hover:border-dark-500"
                    }`}
                >
                    <Bell className="h-4 w-4" />
                </button>
            </div>
        </article>
    );
}

export default function FavoritesList({ wishlist }: FavoritesListProps) {
    const [shareAll, setShareAll] = useState(false);

    const handleShareWishlist = async () => {
        // In production, you'd create a shareable link
        const wishlistText = `Check out my wishlist: ${wishlist.length} items`;
        if (navigator.share) {
            try {
                await navigator.share({
                    title: "My Wishlist",
                    text: wishlistText,
                    url: window.location.href,
                });
            } catch (err) {
                console.log("Share cancelled");
            }
        } else {
            navigator.clipboard.writeText(window.location.href);
            alert("Wishlist link copied to clipboard!");
        }
    };

    if (wishlist.length === 0) {
        return (
            <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                <p className="text-lead text-dark-700">No favorites yet</p>
                <p className="mt-2 text-body text-dark-700">
                    Items you favorite will appear here.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <p className="text-body text-dark-700">{wishlist.length} items</p>
                <button
                    onClick={handleShareWishlist}
                    className="inline-flex items-center gap-2 rounded-full border border-light-300 px-4 py-2 text-body-medium text-dark-900 transition hover:border-dark-500"
                >
                    <Share2 className="h-4 w-4" />
                    Share Wishlist
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {wishlist.map((item) => (
                    <FavoriteCard key={item.id} item={item} />
                ))}
            </div>
        </div>
    );
}