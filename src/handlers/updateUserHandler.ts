import { Request, Response } from "express";
import { config } from "../config/config.js";
import { getBearerToken, hashPassword, validateJWT } from "../helpers/auth.js";
import z, { ZodError } from "zod";
import { updateUser } from "../db/queries/users.js";
import { unauthorizedError } from "../middleware/errors/errors.js";
import jwt from "jsonwebtoken";
const { JsonWebTokenError, TokenExpiredError } = jwt;
const reqSchema = z.object({
    password: z.string(),
    email: z.string().email(),
})
type reqType = z.infer<typeof reqSchema>;

export async function updateUserHandler(
    req: Request,
    res: Response
) {
    try {
        const params: reqType = req.body
        reqSchema.parse(params); // Validate at runtime
        const accessToken = getBearerToken(req);
        const sub = validateJWT(accessToken, config.api.secret);
        const newEmail = params.email;
        const newPassword = await hashPassword(params.password);
        const user = await updateUser(sub, newEmail, newPassword);
        return res.status(200).json(user);
    }
    catch (err: any) {
        if (err instanceof unauthorizedError) {
            return res.status(401).send("Access token is malformed or missing");
        }

        if (err instanceof ZodError) {
            return res.status(400).json({ error: "Invalid request body", details: err.issues });
        }

        if (err instanceof JsonWebTokenError || err instanceof TokenExpiredError) {
            return res.status(401).json({ error: "Invalid or expired access token" });
        }

        console.error("Unexpected error while updating user:", err);
        return res.status(500).json({ error: "Something went wrong while updating user's password and email" });

    }

}