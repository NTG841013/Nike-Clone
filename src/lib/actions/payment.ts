"use server";

import { db } from "@/lib/db";
import { payments } from "@/lib/db/schema/payments";
import { getCurrentUser } from "@/lib/auth/actions";
import { eq } from "drizzle-orm";

export async function addPaymentMethod({
                                           cardNumber,
                                           expiry,
                                           cvc,
                                       }: {
    cardNumber: string;
    expiry: string;
    cvc: string;
}) {
    const user = await getCurrentUser();
    if (!user) return { success: false, message: "Unauthorized" };

    // For demo purposes — don’t store full card details in plaintext!
    const last4 = cardNumber.slice(-4);

    const [card] = await db
        .insert(payments)
        .values({
            order_id: crypto.randomUUID(), // Placeholder until linked to real order
            method: "stripe",
            status: "completed",
            transaction_id: `card-${last4}`,
            paid_at: new Date(),
        })
        .returning();

    return { success: true, card: { ...card, last4, expiry } };
}
