import { revokeRefreshToken } from "../db/queries/refreshTokens.js";
import { getBearerToken } from "../helpers/auth.js";
import { Request, Response } from "express";
export async function revokeRefreshTokenHandler(
    req: Request,
    res: Response
) {
    const refreshToken = getBearerToken(req);
    const revoked = await revokeRefreshToken(refreshToken);
    if (!revoked) {
        return res.status(404).json({ error: "Refresh token not found" });
    }

    return res.status(204).json({ message: "Refresh token revoked successfully" });

}