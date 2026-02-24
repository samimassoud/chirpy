import { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";
import z from "zod";
import { hashPassword } from "../helpers/auth.js";

const reqSchema = z.object({
    password: z.string(),
    email: z.string().email()
})

type reqType = z.infer<typeof reqSchema>;

export async function userCreationHandler(
    req: Request,
    res: Response
) {
    try {
        const params: reqType = req.body
        reqSchema.parse(params); // Validate at runtime
        const password = await hashPassword(params.password);
        const user = await createUser({ email: params.email, hashedPassword: password });
        return res.status(201).json({
            id: user.id,
            email: user.email,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            isChirpyRed: user.isChirpyRed
        });
    }
    catch (err) {
        console.log("Error with request body: ");
        throw (err);
    }

}