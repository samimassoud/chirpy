import { db } from "../index.js";
import { Chirp, chirps } from "../schema.js";
import { and, asc, desc, eq } from "drizzle-orm";

export async function createChirp(chirp: Chirp) {
    const [result] = await db
        .insert(chirps)
        .values(chirp)
        .onConflictDoNothing()
        .returning();
    return result;
}

export async function deleteChirps() {
    const [result] = await db
        .delete(chirps)
    return result;
}


export async function getChirps(order: "asc" | "desc" = "asc") {
    const result = await db
        .select()
        .from(chirps)
        .orderBy(order === "desc" ? desc(chirps.createdAt) : asc(chirps.createdAt))
    return result;
}

export async function getChirpsByAuthor(
    authorId: string) {
    const result = await db
        .select()
        .from(chirps)
        .where(eq(chirps.userId, authorId))
        .orderBy(asc(chirps.createdAt))
    return result;
}

export async function getChrip(id: string) {
    const [result] = await db
        .select()
        .from(chirps)
        .where(eq(chirps.id, id));
    return result;
}

export async function deleteChirp(userId: string, id: string) {
    const [result] = await db
        .delete(chirps)
        .where(and(
            eq(chirps.id, id),
            eq(chirps.userId, userId)
        ))
        .returning();
    return result;
}