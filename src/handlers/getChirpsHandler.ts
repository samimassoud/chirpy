import { Request, Response } from "express";
import { getChrips, getChrip } from "../db/queries/chirps.js";

export async function getChripsHandler(
    req: Request,
    res: Response
) {

    const rows = await getChrips();
    return res.status(200).json(rows);

}

export async function getChripHandler(
    req: Request,
    res: Response
) {
    let id = req.params.chirpId;
    if (Array.isArray(id)) {
        id = id[0]; // take the first one
    }
    const chirp = await getChrip(id)
    return res.status(200).json(chirp);

}