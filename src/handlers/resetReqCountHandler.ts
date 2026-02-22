import { Request, Response } from "express";
import { config } from "../config/config.js";
import { deleteUsers } from "../db/queries/users.js";
import { env } from "node:process";
export async function resetReqCountHandler(
    req: Request,
    res: Response
) {

    if (config.api.platform !== "dev") {
        return res.status(403).send("Forbidden");
    }
    await deleteUsers();
    return res.status(200).json({ message: "All users were deleted!" });
}