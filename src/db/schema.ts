import { pgTable, uuid, boolean, timestamp, text, varchar } from "drizzle-orm/pg-core";
import { ref } from "node:process";

export const users = pgTable("users", {
    id: uuid("id")
        .primaryKey()
        .defaultRandom(),
    createdAt: timestamp("created_at")
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
    email: varchar("email", { length: 256 })
        .unique()
        .notNull(),
    hashedPassword: varchar("hashed_password")
        .notNull()
        .default("unset"),
    isChirpyRed: boolean("is_chirpy_red")
        .default(false)
});

export const chirps = pgTable("chirps", {
    id: uuid("id")
        .primaryKey()
        .defaultRandom(),
    createdAt: timestamp("created_at")
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
    body: varchar("body")
        .notNull(),
    userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
})
export const refreshTokens = pgTable("refresh_tokens", {
    token: text("token")
        .primaryKey()
        .notNull(),
    createdAt: timestamp("created_at")
        .notNull()
        .defaultNow(),
    updatedAt: timestamp("updated_at")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
    userId: uuid("user_id")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at")
        .notNull(),
    revokedAt: timestamp("revoked_at"),
})
export type Chirp = typeof chirps.$inferInsert;
export type User = typeof users.$inferInsert;
export type RefreshTokens = typeof refreshTokens.$inferInsert;