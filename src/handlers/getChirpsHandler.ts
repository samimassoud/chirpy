import { Request, Response } from "express";
import { getChrips } from "../db/queries/chirps.js";
export async function getChripsHandler(
    req: Request,
    res: Response
) {

    const rows = await getChrips();
    return res.status(200).json(rows);

}