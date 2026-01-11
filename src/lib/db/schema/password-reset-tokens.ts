import { pgTable, varchar, timestamp } from "drizzle-orm/pg-core";

export const passwordResetTokens = pgTable("password_reset_tokens", {
    id: varchar("id").primaryKey(),
    userId: varchar("user_id").notNull(),
    token: varchar("token").notNull(),
    expiresAt: timestamp("expires_at").notNull(),
});
