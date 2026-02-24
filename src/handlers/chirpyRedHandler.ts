import { Request, Response } from "express";
import { getUser, getUserByID, setChirpyRed } from "../db/queries/users.js";
import z, { ZodError } from "zod";
import { getAPIKey } from "../helpers/auth.js";
import { unauthorizedError } from "../middleware/errors/errors.js";
import { config } from "../config/config.js";

const reqSchema = z.object({
    event: z.literal("user.upgraded"),
    data: z.object({
        userId: z.string()
    })
})

type reqType = z.infer<typeof reqSchema>;

export async function chirpyRedHandler(
    req: Request,
    res: Response
) {
    try {
        const params: reqType = req.body
        reqSchema.parse(params); // Validate at runtime
        const apiKey = getAPIKey(req);
        if (apiKey !== (config.api.polkaKey)) {
            return res.status(401).send("Authentication failed")
        }
        const user = await getUserByID(params.data.userId);
        if (!user) {
            return res.status(404).send(`User with ID: ${params.data.userId} was not found`);
        }
        const update = await setChirpyRed(user.id);
        if (!update) {
            return res.status(500).json({ error: "Failed to upgrade user to Chirpy Red" });
        }
        return res.status(204).json({});
    }
    catch (err: any) {
        if (err instanceof ZodError) {
            // If the only issue is that "event" didn't match
            const eventError = err.issues.find(e => e.path.includes("event"));
            if (eventError) {
                // Immediately respond with a 204 status code.
                return res.status(204).json({});
            }
            // Otherwise it's a malformed body
            return res.status(400).json({ error: "Invalid request body", details: err.issues });
        }
        if (err instanceof unauthorizedError) {
            return res.status(401).send("No authorization header");
        }

    }
}