import { Request, Response } from "express";
import z from "zod";
import { createChirp } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "../helpers/auth.js";
import { config } from "../config/config.js";
import { unauthorizedError } from "../middleware/errors/errors.js";

const reqSchema = z.object({
    body: z.string(),
})

type reqType = z.infer<typeof reqSchema>;

export async function chirpCreationHandler(
    req: Request,
    res: Response
) {
    try {
        const params: reqType = req.body
        reqSchema.parse(params); // Validate at runtime
        const token = getBearerToken(req);
        const sub = validateJWT(token, config.api.secret);
        const chirp = await createChirp({ body: params.body, userId: sub });
        return res.status(201).json(chirp);
    }
    catch (err: any) {
        if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
            return res.status(401).json({ error: "Invalid or expired access token" });
        }
        if (err instanceof unauthorizedError) {
            console.error("Unathorized Access", err);
            return res.status(401).json({ error: "Unauthorized access" });
        }

    }

}