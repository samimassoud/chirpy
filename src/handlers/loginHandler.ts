import { Request, Response } from "express";
import { getUser } from "../db/queries/users.js";
import z, { boolean, email } from "zod";
import { hashPassword, makeJWT, makeRefreshToken, verifyPassword } from "../helpers/auth.js";
import { config } from "../config/config.js";
import { createRefreshToken } from "../db/queries/refreshTokens.js";

const reqSchema = z.object({
    password: z.string(),
    email: z.string().email(),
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
        const token = makeJWT(user.id, config.api.secret);
        const refreshToken = makeRefreshToken();
        createRefreshToken({
            token: refreshToken,
            userId: user.id,
            expiresAt: new Date((Date.now() + 60 * 60 * 24 * 60 * 1000))
            // 1000 ms * 60 = 1 min * 60 = 1 hr * 24 = 1 day * 60 = 60 days
        });
        return res.status(200).json({
            id: user.id,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            email: user.email,
            token: token,
            refreshToken: refreshToken,
            isChirpyRed: user.isChirpyRed
        });
    }
    catch (err) {
        console.log("Error with request body: ");
        throw (err);
    }
}