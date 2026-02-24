import { db } from "../index.js";
import { refreshTokens, RefreshTokens, User, users } from "../schema.js";
import { eq } from "drizzle-orm";

export async function createRefreshToken(refreshToken: RefreshTokens) {
    const [result] = await db
        .insert(refreshTokens)
        .values(refreshToken)
        .onConflictDoNothing()
        .returning();
    return result;
}

export async function getUserFromRefreshToken(
    refreshToken: string
) {
    const [result] = await db
        .select({
            userId: users.id,
            expiresAt: refreshTokens.expiresAt,
            revokedAt: refreshTokens.revokedAt
        })
        .from(refreshTokens)
        .innerJoin(users,
            eq(refreshTokens.userId, users.id))
        .where(eq(refreshTokens.token, refreshToken))

    return result
}

export async function revokeRefreshToken(
    refreshToken: string
) {
    const [result] = await db
        .update(refreshTokens)
        .set({ revokedAt: new Date() })
        .where(eq(refreshTokens.token, refreshToken))
        .returning({ token: refreshTokens.token })

    return result;
}