import { db } from "../index.js";
import { User, users } from "../schema.js";
import { eq } from "drizzle-orm";

export async function createUser(user: User) {
    const [result] = await db
        .insert(users)
        .values(user)
        .onConflictDoNothing()
        .returning();
    return result;
}

export async function deleteUsers() {
    const [result] = await db
        .delete(users)
    return result;
}

export async function getUser(email: string) {
    const [result] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
    return result
}
export async function getUserByID(id: string) {
    const [result] = await db
        .select()
        .from(users)
        .where(eq(users.id, id))
    return result
}

export async function updateUser(
    userId: string,
    email: string,
    password: string
) {
    const [result] = await db
        .update(users)
        .set({ email: email, hashedPassword: password })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
            isChirpyRed: users.isChirpyRed
        })
    return result;

}

export async function setChirpyRed(
    userId: string
) {
    const [result] = await db
        .update(users)
        .set({ isChirpyRed: true })
        .where(eq(users.id, userId))
        .returning({
            id: users.id,
            email: users.email,
            createdAt: users.createdAt,
            updatedAt: users.updatedAt,
            isChirpyRed: users.isChirpyRed
        })
    return result;

}