import { Request, Response } from "express";
import { getUser } from "../db/queries/users.js";
import z, { boolean, email } from "zod";
import { hashPassword, makeJWT, verifyPassword } from "../helpers/auth.js";
import { config } from "../config/config.js";

const reqSchema = z.object({
    password: z.string(),
    email: z.string().email(),
    expiresInSeconds: z.number().optional()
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
        const time = Math.floor(Date.now() / 1000) + (params.expiresInSeconds ?? 3600);
        const token = makeJWT(user.id, time, config.api.secret);
        return res.status(200).json({
            id: user.id,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            email: user.email,
            token: token
        });
    }
    catch (err) {
        console.log("Error with request body: ");
        throw (err);
    }
}