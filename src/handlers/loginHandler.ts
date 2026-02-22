import { Request, Response } from "express";
import { getUser } from "../db/queries/users.js";
import z, { boolean, email } from "zod";
import { hashPassword, verifyPassword } from "../helpers/auth.js";

const reqSchema = z.object({
    password: z.string(),
    email: z.string().email()
})

type reqType = z.infer<typeof reqSchema>;

export async function userLoginHandler(
    req: Request,
    res: Response
) {

    try {
        const params: reqType = req.body
        reqSchema.parse(params); // Validate at runtime
        const email = params.email;
        const password = params.password;
        const user = await getUser(email);
        if (!user) return res.status(401).send("Unauthorized: incorrect email or password");
        if (!(await verifyPassword(password, user.hashedPassword))) {
            return res.status(401).send(`Unauthorized: incorrect email or password`);
        }
        return res.status(200).json({
            id: user.id,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            email: user.email,
        });
    }
    catch (err) {
        console.log("Error with request body: ");
        throw (err);
    }
}