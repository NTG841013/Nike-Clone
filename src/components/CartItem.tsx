"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Minus, Plus, Trash2 } from "lucide-react";
import { updateCartItem, removeCartItem, type CartItem as CartItemType } from "@/lib/actions/cart";
import { useCartStore } from "@/store/cart.store";

interface CartItemProps {
    item: CartItemType;
}

export default function CartItem({ item }: CartItemProps) {
    const { setItemCount } = useCartStore();
    const [isUpdating, setIsUpdating] = useState(false);
    const [quantity, setQuantity] = useState(item.quantity);

    const price = item.variant.salePrice ? Number(item.variant.salePrice) : Number(item.variant.price);
    const displayPrice = `$${price.toFixed(2)}`;

    const handleQuantityChange = async (newQuantity: number) => {
        if (isUpdating || newQuantity < 1) return;
        setIsUpdating(true);
        setQuantity(newQuantity);

        const result = await updateCartItem(item.id, newQuantity);
        if (result.success) {
            const diff = newQuantity - item.quantity;
            setItemCount(Math.max(0, quantity + diff));
        } else {
            setQuantity(item.quantity);
        }
        setIsUpdating(false);
    };

    const handleRemove = async () => {
        if (isUpdating) return;
        setIsUpdating(true);

        const result = await removeCartItem(item.id);
        if (result.success) {
            setItemCount(Math.max(0, quantity - item.quantity));
        }

        setIsUpdating(false);
    };

    const deliveryStatus = Math.random() > 0.5
        ? { text: "Estimated arrival 24 Sep 2025", color: "text-[--color-orange]" }
        : { text: "Delivered on 04 August", color: "text-[--color-green]" };

    return (
        <article className="flex gap-4 rounded-xl border border-light-300 bg-light-100 p-4">
            <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-lg bg-light-200">
                <Image
                    src={item.image || "/shoes/shoe-1.jpg"}
                    alt={item.product.name}
                    fill
                    sizes="128px"
                    className="object-cover"
                />
            </div>

            <div className="flex flex-1 flex-col justify-between">
                <div>
                    <p className={`mb-1 text-caption ${deliveryStatus.color}`}>{deliveryStatus.text}</p>
                    <h3 className="text-heading-3 text-dark-900">{item.product.name}</h3>
                    <p className="text-body text-dark-700">Men&apos;s Shoes</p>

                    <div className="mt-2 flex items-center gap-4 text-body text-dark-700">
                        <span>Size {item.variant.size?.name || "N/A"}</span>
                        <span>Quantity</span>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => handleQuantityChange(quantity - 1)}
                                disabled={isUpdating || quantity <= 1}
                                className="flex h-8 w-8 items-center justify-center rounded-md border border-light-300 transition hover:border-dark-500 disabled:opacity-50"
                            >
                                <Minus className="h-4 w-4" />
                            </button>
                            <span className="w-8 text-center text-body-medium">{quantity}</span>
                            <button
                                onClick={() => handleQuantityChange(quantity + 1)}
                                disabled={isUpdating || quantity >= item.variant.inStock}
                                className="flex h-8 w-8 items-center justify-center rounded-md border border-light-300 transition hover:border-dark-500 disabled:opacity-50"
                            >
                                <Plus className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex flex-col items-end justify-between">
                <p className="text-body-medium text-dark-900">{displayPrice}</p>
                <button
                    onClick={handleRemove}
                    disabled={isUpdating}
                    className="flex items-center gap-1 text-caption text-[--color-red] transition hover:opacity-80 disabled:opacity-50"
                >
                    <Trash2 className="h-4 w-4" />
                    Cancel Order
                </button>
            </div>
        </article>
    );
}
