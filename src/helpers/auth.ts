import * as argon2 from "argon2";
import { Request } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { unauthorizedError } from "../middleware/errors/errors.js";
import * as crypto from "crypto";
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

type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;
export function makeJWT(
    userID: string,
    secret: string
): string {
    const payload: Payload = {
        iss: "chirpy",
        sub: userID,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + (3600)
    }
    const token = jwt.sign(payload, secret)
    return token;
}

export function validateJWT(
    tokenString: string,
    secret: string
): string {
    try {
        const payload: Payload = jwt.verify(tokenString, secret) as Payload;
        return payload.sub!;
    }
    catch (err) {
        throw new unauthorizedError(`The token was found to be either invalid or expired
        \nError: ${err}`);
    }
}

export function getBearerToken(
    req: Request
): string {
    const auth = req.get('Authorization');
    if (!auth) throw new unauthorizedError("No Authorization header");
    return auth.replace(/^Bearer\s+/, "");

}

export function makeRefreshToken() {
    return crypto.randomBytes(32).toString('hex');
}

export function getAPIKey(
    req: Request
) {
    const auth = req.get('Authorization');
    if (!auth) throw new unauthorizedError("No Authorization header");
    return auth.replace(/^ApiKey\s+/, "");
}