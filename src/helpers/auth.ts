import * as argon2 from "argon2";

export async function hashPassword(
    password: string
): Promise<string> {

    try {
        const hashedPassword = await argon2.hash(password);
        return hashedPassword;
    }
    catch (err) {
        throw err;
    }
}

export async function verifyPassword(
    password: string,
    hash: string
): Promise<boolean> {

    try {
        if (await argon2.verify(hash, password)) {
            return true;
        }
        else return false;
    }
    catch (err) {
        throw err;
    }
}