"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import OrdersList from "@/components/OrdersList";
import FavoritesList from "@/components/FavoritesList";
import AddressBook from "@/components/AddressBook";
import MyDetails from "@/components/MyDetails";
import PaymentMethods from "@/components/PaymentMethods";
import type { UserOrder } from "@/lib/actions/orders";
import type { WishlistItem } from "@/lib/actions/wishlist";
import type { Address } from "@/lib/actions/address";

interface AccountTabsProps {
    activeTab: string;
    orders: UserOrder[];
    wishlist: WishlistItem[];
    addresses: Address[];
    userId: string;
    user: {
        id: string;
        name: string | null;
        email: string;
        image?: string | null;
    };
}

const TABS = [
    { id: "orders", label: "My Orders" },
    { id: "favorites", label: "Favorites" },
    { id: "details", label: "My Details" },
    { id: "payment", label: "Payment Methods" },
    { id: "address", label: "Address Book" },
] as const;

export default function AccountTabs({ activeTab, orders, wishlist, addresses, userId, user }: AccountTabsProps) {
    const pathname = usePathname();

    return (
        <div>
            {/* Tabs Navigation */}
            <nav className="mb-8 flex gap-8 border-b border-light-300 overflow-x-auto" aria-label="Account sections">
                {TABS.map((tab) => (
                    <Link
                        key={tab.id}
                        href={`${pathname}?tab=${tab.id}`}
                        className={`pb-4 text-body whitespace-nowrap transition-colors ${
                            activeTab === tab.id
                                ? "border-b-2 border-dark-900 text-dark-900"
                                : "text-dark-700 hover:text-dark-900"
                        }`}
                    >
                        {tab.label}
                    </Link>
                ))}
            </nav>

            {/* Tab Content */}
            <div>
                {activeTab === "orders" && <OrdersList orders={orders} />}
                {activeTab === "favorites" && <FavoritesList wishlist={wishlist} />}
                {activeTab === "details" && <MyDetails user={user} />}
                {activeTab === "payment" && <PaymentMethods userId={userId} />}
                {activeTab === "address" && <AddressBook addresses={addresses} userId={userId} />}
            </div>
        </div>
    );
}