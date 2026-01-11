// src/lib/actions/admin/activity.ts
"use server";

import { db } from "@/lib/db";
import { adminActivityLog } from "@/lib/db/schema/admin";
import { headers } from "next/headers";

export async function logAdminActivity(
    adminId: string,
    action: string,
    entityType: string,
    entityId: string | null,
    metadata?: any
) {
    try {
        const headersList = await headers();
        const ipAddress = headersList.get("x-forwarded-for") ||
            headersList.get("x-real-ip") ||
            "unknown";

        await db.insert(adminActivityLog).values({
            adminId,
            action,
            entityType,
            entityId,
            metadata,
            ipAddress,
        });
    } catch (error) {
        console.error("Failed to log admin activity:", error);
    }
}