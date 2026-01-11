// src/lib/auth/admin.ts
"use server";

import { getCurrentUser } from "@/lib/auth/actions";
import { db } from "@/lib/db";
import { userRoles } from "@/lib/db/schema/admin";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";

export async function requireAdmin() {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/sign-in?redirect=/admin");
    }

    const role = await db
        .select()
        .from(userRoles)
        .where(eq(userRoles.userId, user.id))
        .limit(1);

    if (!role.length || (role[0].role !== 'admin' && role[0].role !== 'super_admin')) {
        redirect("/"); // Redirect to home if not admin
    }

    return { user, role: role[0].role };
}

export async function isAdmin(userId: string): Promise<boolean> {
    const role = await db
        .select()
        .from(userRoles)
        .where(eq(userRoles.userId, userId))
        .limit(1);

    return role.length > 0 && (role[0].role === 'admin' || role[0].role === 'super_admin');
}

export async function getUserRole(userId: string) {
    const role = await db
        .select()
        .from(userRoles)
        .where(eq(userRoles.userId, userId))
        .limit(1);

    return role.length > 0 ? role[0].role : 'customer';
}