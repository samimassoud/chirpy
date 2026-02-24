import { Request, Response } from "express";
import { getBearerToken, makeJWT, validateJWT } from "../helpers/auth.js";
import { config } from "../config/config.js";
import { getUserFromRefreshToken } from "../db/queries/refreshTokens.js";

export async function refreshTokenHandler(
    req: Request,
    res: Response
) {
    const refreshToken = getBearerToken(req);
    const user = await getUserFromRefreshToken(refreshToken);
    if (!user) {
        return res.status(401).json({ error: "Invalid refresh token" });
    }

    if (user.revokedAt !== null) {
        return res.status(401).json({ error: "Token has been revoked" });
    }

    if (new Date(user.expiresAt) < new Date()) {
        return res.status(401).json({ error: "Token has expired" });
    }
    const token = makeJWT(user.userId, config.api.secret);
    return res.status(200).json({ token: token });

}