import React from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/actions";
import { getUserOrders } from "@/lib/actions/orders";
import { getUserWishlist } from "@/lib/actions/wishlist";
import { getUserAddresses } from "@/lib/actions/address";
import AccountHeader from "@/components/AccountHeader";
import AccountTabs from "@/components/AccountTabs";

export default async function AccountPage({
                                              searchParams,
                                          }: {
    searchParams: Promise<{ tab?: string }>;
}) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/sign-in?redirect=/account");
    }

    const params = await searchParams;
    const activeTab = params.tab || "orders";

    const orders = activeTab === "orders" ? await getUserOrders(user.id) : [];
    const wishlist = activeTab === "favorites" ? await getUserWishlist(user.id) : [];
    const addresses = activeTab === "address" ? await getUserAddresses(user.id) : [];

    return (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <AccountHeader user={user} />
            <AccountTabs
                activeTab={activeTab}
                orders={orders}
                wishlist={wishlist}
                addresses={addresses}
                userId={user.id}
                user={user}
            />
        </main>
    );
}