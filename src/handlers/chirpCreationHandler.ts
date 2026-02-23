import { Request, Response } from "express";
import z from "zod";
import { createChirp } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "../helpers/auth.js";
import { config } from "../config/config.js";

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
        console.log(`Auth header: ${req.get('Authorization')}`)
        const token = getBearerToken(req);
        console.log(`token: ${token}`);
        const sub = validateJWT(token, config.api.secret);
        console.log(`sub: ${sub}`);
        const chirp = await createChirp({ body: params.body, userId: sub });
        return res.status(201).json(chirp);
    }
    catch (err) {
        console.log("Error with request body");
        throw (err);
    }

}