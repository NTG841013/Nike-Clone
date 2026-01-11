"use client";

import { useEffect } from "react";
import { useCartStore } from "@/store/cart.store";

interface CartSyncProps {
    itemCount: number;
}

export default function CartSync({ itemCount }: CartSyncProps) {
    const { setItemCount } = useCartStore();

    useEffect(() => {
        setItemCount(itemCount);
    }, [itemCount, setItemCount]);

    return null;
}