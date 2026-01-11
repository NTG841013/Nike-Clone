// src/app/api/auth/change-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { hash, compare } from "bcryptjs";
import { db } from "@/lib/db";
import { accounts } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

export async function POST(req: NextRequest) {
    try {
        // Get current session
        const session = await auth.api.getSession({
            headers: await headers()
        });

        if (!session?.user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const body = await req.json();
        const { currentPassword, newPassword } = body;

        // Validate input
        if (!currentPassword || !newPassword) {
            return NextResponse.json(
                { success: false, message: "Current password and new password are required" },
                { status: 400 }
            );
        }

        if (newPassword.length < 8) {
            return NextResponse.json(
                { success: false, message: "New password must be at least 8 characters long" },
                { status: 400 }
            );
        }

        // Get user's account with password
        const userAccount = await db
            .select()
            .from(accounts)
            .where(
                and(
                    eq(accounts.userId, session.user.id),
                    eq(accounts.providerId, "credential")
                )
            )
            .limit(1);

        if (!userAccount.length || !userAccount[0].password) {
            return NextResponse.json(
                { success: false, message: "No password found for this account" },
                { status: 400 }
            );
        }

        // Verify current password
        const isValidPassword = await compare(
            currentPassword,
            userAccount[0].password
        );

        if (!isValidPassword) {
            return NextResponse.json(
                { success: false, message: "Current password is incorrect" },
                { status: 400 }
            );
        }

        // Hash new password
        const hashedPassword = await hash(newPassword, 10);

        // Update password in database
        await db
            .update(accounts)
            .set({
                password: hashedPassword,
                updatedAt: new Date()
            })
            .where(eq(accounts.id, userAccount[0].id));

        return NextResponse.json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {
        console.error("Error changing password:", error);
        return NextResponse.json(
            { success: false, message: "Failed to change password" },
            { status: 500 }
        );
    }
}