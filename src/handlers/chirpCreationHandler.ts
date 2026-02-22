import { Request, Response } from "express";
import z from "zod";
import { createChirp } from "../db/queries/chirps.js";

const reqSchema = z.object({
    body: z.string(),
    userId: z.string()
})

type reqType = z.infer<typeof reqSchema>;

export async function chirpCreationHandler(
    req: Request,
    res: Response
) {
    try {
        const params: reqType = req.body
        reqSchema.parse(params); // Validate at runtime
        const chirp = await createChirp({ body: params.body, userId: params.userId });
        return res.status(201).json(chirp);
    }
    catch (err) {
        console.log("Error with request body");
        throw (err);
    }

}