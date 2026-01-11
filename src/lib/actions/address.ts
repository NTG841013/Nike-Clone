"use server";

import { db } from "@/lib/db";
import { addresses } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type Address = {
    id: string;
    type: "billing" | "shipping";
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    isDefault: boolean;
};

export async function getUserAddresses(userId: string): Promise<Address[]> {
    try {
        const userAddresses = await db
            .select()
            .from(addresses)
            .where(eq(addresses.userId, userId))
            .orderBy(addresses.isDefault);

        return userAddresses.map((addr) => ({
            id: addr.id,
            type: addr.type,
            line1: addr.line1,
            line2: addr.line2,
            city: addr.city,
            state: addr.state,
            country: addr.country,
            postalCode: addr.postalCode,
            isDefault: addr.isDefault,
        }));
    } catch (error) {
        console.error("Error fetching addresses:", error);
        return [];
    }
}

export async function createAddress(
    userId: string,
    data: Omit<Address, "id">
): Promise<{ success: boolean; message?: string; addressId?: string }> {
    try {
        // If this is set as default, unset other defaults of same type
        if (data.isDefault) {
            await db
                .update(addresses)
                .set({ isDefault: false })
                .where(and(eq(addresses.userId, userId), eq(addresses.type, data.type)));
        }

        const newAddress = await db
            .insert(addresses)
            .values({
                userId,
                ...data,
            })
            .returning();

        revalidatePath("/account");
        return { success: true, addressId: newAddress[0].id };
    } catch (error) {
        console.error("Error creating address:", error);
        return { success: false, message: "Failed to create address" };
    }
}

export async function updateAddress(
    addressId: string,
    userId: string,
    data: Partial<Omit<Address, "id">>
): Promise<{ success: boolean; message?: string }> {
    try {
        // Verify ownership
        const existing = await db
            .select()
            .from(addresses)
            .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
            .limit(1);

        if (!existing.length) {
            return { success: false, message: "Address not found" };
        }

        // If setting as default, unset other defaults of same type
        if (data.isDefault && data.type) {
            await db
                .update(addresses)
                .set({ isDefault: false })
                .where(and(eq(addresses.userId, userId), eq(addresses.type, data.type)));
        }

        await db.update(addresses).set(data).where(eq(addresses.id, addressId));

        revalidatePath("/account");
        return { success: true };
    } catch (error) {
        console.error("Error updating address:", error);
        return { success: false, message: "Failed to update address" };
    }
}

export async function deleteAddress(
    addressId: string,
    userId: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Verify ownership
        const existing = await db
            .select()
            .from(addresses)
            .where(and(eq(addresses.id, addressId), eq(addresses.userId, userId)))
            .limit(1);

        if (!existing.length) {
            return { success: false, message: "Address not found" };
        }

        await db.delete(addresses).where(eq(addresses.id, addressId));

        revalidatePath("/account");
        return { success: true };
    } catch (error) {
        console.error("Error deleting address:", error);
        return { success: false, message: "Failed to delete address" };
    }
}