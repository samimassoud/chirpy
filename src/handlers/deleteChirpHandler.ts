import { Request, Response } from "express";
import { deleteChirp, getChrip } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "../helpers/auth.js";
import { config } from "../config/config.js";
import jwt from "jsonwebtoken";
import { unauthorizedError } from "../middleware/errors/errors.js";
const { JsonWebTokenError, TokenExpiredError } = jwt;

export async function deleteChirpHandler(
    req: Request,
    res: Response
) {
    try {
        let id = req.params.chirpId;
        if (Array.isArray(id)) {
            id = id[0]; // take the first one
        }

        const accessToken = getBearerToken(req);
        const sub = validateJWT(accessToken, config.api.secret);

        // Checking if chirp exists
        const chirp = await getChrip(id);
        if (!chirp) {
            return res.status(404).json({ error: "Chirp not found" });
        }

        // Attempting to delete with ownership check
        const deleted = await deleteChirp(sub, id);
        if (!deleted) {
            return res.status(403).json({ error: "Forbidden: chirp does not belong to you" });
        }
        return res.status(204).json(deleted);
    }
    catch (err: any) {
        if (err instanceof unauthorizedError) {
            return res.status(401).send("Access token is malformed or missing");
        }

        if (err instanceof JsonWebTokenError || err instanceof TokenExpiredError) {
            return res.status(401).json({ error: "Invalid or expired access token" });
        }
        console.error("Unexpected error while deleting chirp:", err);
    }
}