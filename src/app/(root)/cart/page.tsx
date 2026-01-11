import React from "react";
import Link from "next/link";
import { getCart } from "@/lib/actions/cart";
import { getCurrentUser } from "@/lib/auth/actions";
import CartItem from "@/components/CartItem";
import CartSummary from "@/components/CartSummary";
import CartSync from "@/components/CartSync";

export default async function CartPage() {
    const cart = await getCart();
    const user = await getCurrentUser();
    const isAuthenticated = !!user;

    if (!cart || cart.items.length === 0) {
        return (
            <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                <h1 className="mb-8 text-heading-2 text-dark-900">Cart</h1>

                <div className="rounded-xl border border-light-300 bg-light-100 p-12 text-center">
                    <p className="text-lead text-dark-700">Your cart is empty</p>
                    <p className="mt-2 text-body text-dark-700">
                        Add some items to get started!
                    </p>
                    <Link
                        href="/products"
                        className="mt-6 inline-block rounded-full bg-dark-900 px-6 py-3 text-body-medium text-light-100 transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-[--color-dark-500]"
                    >
                        Browse Products
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <>
            <CartSync itemCount={cart.itemCount} />

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <h1 className="mb-8 text-heading-2 text-dark-900">Cart</h1>

                <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px]">
                    <section className="space-y-4">
                        {cart.items.map((item) => (
                            <CartItem key={item.id} item={item} />
                        ))}
                    </section>

                    <CartSummary
                        subtotal={cart.subtotal}
                        isAuthenticated={isAuthenticated}
                    />
                </div>
            </main>
        </>
    );
}