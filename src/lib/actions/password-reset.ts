// src/lib/actions/password-reset.ts
"use server";

import { db } from "@/lib/db";
import { users, passwordResetTokens } from "@/lib/db/schema";
import { eq, gt } from "drizzle-orm";
import { randomBytes } from "crypto";
import { hash } from "bcryptjs";
import { accounts } from "@/lib/db/schema";

export async function requestPasswordReset(
    email: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Find user
        const user = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
            .limit(1);

        if (!user.length) {
            // Don't reveal if email exists - security best practice
            return {
                success: true,
                message: "If an account exists, a reset link has been sent"
            };
        }

        // Generate secure token
        const token = randomBytes(32).toString("hex");
        const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

        // Delete any existing tokens for this user
        await db
            .delete(passwordResetTokens)
            .where(eq(passwordResetTokens.userId, user[0].id));

        // Create new token
        await db.insert(passwordResetTokens).values({
            userId: user[0].id,
            token,
            expiresAt,
        });

        // TODO: Send email with reset link
        // For now, log it (in production, use Resend/SendGrid)
        console.log(`Password reset link: ${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`);

        return {
            success: true,
            message: "If an account exists, a reset link has been sent"
        };
    } catch (error) {
        console.error("Password reset request error:", error);
        return { success: false, message: "Failed to process request" };
    }
}

export async function resetPassword(
    token: string,
    newPassword: string
): Promise<{ success: boolean; message?: string }> {
    try {
        // Validate password length
        if (newPassword.length < 8) {
            return {
                success: false,
                message: "Password must be at least 8 characters"
            };
        }

        // Find valid token
        const resetToken = await db
            .select()
            .from(passwordResetTokens)
            .where(
                eq(passwordResetTokens.token, token)
            )
            .limit(1);

        if (!resetToken.length) {
            return { success: false, message: "Invalid or expired reset link" };
        }

        // Check if token is expired
        if (new Date() > resetToken[0].expiresAt) {
            await db
                .delete(passwordResetTokens)
                .where(eq(passwordResetTokens.token, token));
            return { success: false, message: "Reset link has expired" };
        }

        // Hash new password
        const hashedPassword = await hash(newPassword, 10);

        // Update password in accounts table
        await db
            .update(accounts)
            .set({
                password: hashedPassword,
                updatedAt: new Date()
            })
            .where(eq(accounts.userId, resetToken[0].userId));

        // Delete used token
        await db
            .delete(passwordResetTokens)
            .where(eq(passwordResetTokens.token, token));

        return { success: true, message: "Password successfully reset" };
    } catch (error) {
        console.error("Password reset error:", error);
        return { success: false, message: "Failed to reset password" };
    }
}

export async function validateResetToken(
    token: string
): Promise<{ valid: boolean }> {
    try {
        const resetToken = await db
            .select()
            .from(passwordResetTokens)
            .where(eq(passwordResetTokens.token, token))
            .limit(1);

        if (!resetToken.length) {
            return { valid: false };
        }

        // Check expiration
        if (new Date() > resetToken[0].expiresAt) {
            await db
                .delete(passwordResetTokens)
                .where(eq(passwordResetTokens.token, token));
            return { valid: false };
        }

        return { valid: true };
    } catch (error) {
        return { valid: false };
    }
}