"use server";

import { cookies, headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { guests } from "@/lib/db/schema/index";
import { and, eq, lt } from "drizzle-orm";
import { randomUUID } from "crypto";
import { mergeGuestCartToUser } from "@/lib/utils/mergeSessions";

const COOKIE_OPTIONS = {
    httpOnly: true as const,
    secure: true as const,
    sameSite: "strict" as const,
    path: "/" as const,
    maxAge: 60 * 60 * 24 * 7, // 7 days
};

const emailSchema = z.string().email();
const passwordSchema = z.string().min(8).max(128);
const nameSchema = z.string().min(1).max(100);

export async function createGuestSession() {
    const cookieStore = await cookies();
    const existing = cookieStore.get("guest_session");
    if (existing?.value) {
        return { ok: true, sessionToken: existing.value };
    }

    const sessionToken = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + COOKIE_OPTIONS.maxAge * 1000);

    await db.insert(guests).values({
        sessionToken,
        expiresAt,
    });

    cookieStore.set("guest_session", sessionToken, COOKIE_OPTIONS);
    return { ok: true, sessionToken };
}

export async function guestSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get("guest_session")?.value;
    if (!token) {
        return { sessionToken: null };
    }
    const now = new Date();
    await db
        .delete(guests)
        .where(and(eq(guests.sessionToken, token), lt(guests.expiresAt, now)));

    return { sessionToken: token };
}

const signUpSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
    name: nameSchema,
});

export async function signUp(formData: FormData) {
    const rawData = {
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        password: formData.get('password') as string,
    }

    const data = signUpSchema.parse(rawData);

    const res = await auth.api.signUpEmail({
        body: {
            email: data.email,
            password: data.password,
            name: data.name,
        },
    });

    await migrateGuestToUser(res.user?.id);
    return { ok: true, userId: res.user?.id };
}

const signInSchema = z.object({
    email: emailSchema,
    password: passwordSchema,
});

export async function signIn(formData: FormData) {
    const rawData = {
        email: formData.get('email') as string,
        password: formData.get('password') as string,
    }

    const data = signInSchema.parse(rawData);

    const res = await auth.api.signInEmail({
        body: {
            email: data.email,
            password: data.password,
        },
    });

    await migrateGuestToUser(res.user?.id);
    return { ok: true, userId: res.user?.id };
}

export async function getCurrentUser() {
    try {
        const session = await auth.api.getSession({
            headers: await headers()
        })

        return session?.user ?? null;
    } catch (e) {
        console.log(e);
        return null;
    }
}

// ✅ FIXED: Proper logout with better-auth
export async function signOut() {
    try {
        const headersList = await headers();

        // Sign out using better-auth API
        await auth.api.signOut({
            headers: headersList
        });

        // Clear cookies manually as backup
        const cookieStore = await cookies();
        cookieStore.delete('auth_session');
        cookieStore.delete('guest_session');

        return { ok: true };
    } catch (error) {
        console.error('Logout error:', error);
        // Even if error, clear cookies
        const cookieStore = await cookies();
        cookieStore.delete('auth_session');
        cookieStore.delete('guest_session');

        return { ok: false, error: 'Failed to logout' };
    }
}

export async function mergeGuestCartWithUserCart() {
    await migrateGuestToUser();
    return { ok: true };
}

async function migrateGuestToUser(userId?: string) {
    const cookieStore = await cookies();
    const token = cookieStore.get("guest_session")?.value;
    if (!token) return;

    // Find guest by session token
    const guest = await db.query.guests.findFirst({
        where: (guests, { eq }) => eq(guests.sessionToken, token),
    });

    if (!guest) return;

    // If userId is provided, merge carts
    if (userId) {
        await mergeGuestCartToUser(guest.id, userId);
    } else {
        // Just delete guest session
        await db.delete(guests).where(eq(guests.sessionToken, token));
    }

    cookieStore.delete("guest_session");
}