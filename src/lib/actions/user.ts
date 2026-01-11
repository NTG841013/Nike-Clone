"use server";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function updateUserProfile(
    userId: string,
    data: { name?: string; image?: string }
): Promise<{ success: boolean; message?: string }> {
    try {
        await db
            .update(users)
            .set({
                ...data,
                updatedAt: new Date(),
            })
            .where(eq(users.id, userId));

        revalidatePath("/account");
        return { success: true };
    } catch (error) {
        console.error("Error updating user profile:", error);
        return { success: false, message: "Failed to update profile" };
    }
}