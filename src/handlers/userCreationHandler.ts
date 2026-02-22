import { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";
import z from "zod";

const reqSchema = z.object({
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
        const user = await createUser({ email: params.email });
        return res.status(201).json(user);
    }
    catch (err) {
        console.log("Error with request body: ");
        throw (err);
    }

}