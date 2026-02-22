import { NextFunction, Request, Response } from "express";
import { z } from "zod";
import { badRequestError } from "../middleware/errors/errors.js";

const schema = z.object({
    body: z.string().max(140, "Chirp is too long. Max length is 140")
});

type RequestType = z.infer<typeof schema>;

export function chirpValidateHandler(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const params: RequestType = req.body;
        schema.parse(params);
        const bodyArray = params.body.split(" ");
        for (let [index, word] of bodyArray.entries()) {
            word = word.toLowerCase();
            if (word.includes("kerfuffle")
                || word.includes("sharbert")
                || word.includes("fornax")
            ) {
                bodyArray[index] = "****";
            }
        }
        const cleanedBody = bodyArray.join(" ");
        return res.status(200).json({ cleanedBody: cleanedBody });
    }
    catch (err) {
        if (err instanceof z.ZodError) {
            const message = err.issues[0].message;
            next(new badRequestError(message));
        }
        next();
    }
}