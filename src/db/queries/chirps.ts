import { db } from "../index.js";
import { Chirp, chirps } from "../schema.js";
import { asc, eq } from "drizzle-orm";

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


export async function getChrips() {
    const result = await db
        .select()
        .from(chirps)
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