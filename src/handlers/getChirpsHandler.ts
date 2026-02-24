import { Request, Response } from "express";
import { getChrip, getChirpsByAuthor, getChirps } from "../db/queries/chirps.js";

export async function getChripsHandler(
    req: Request,
    res: Response
) {
    const authorId = req.query.authorId as string | undefined;
    const sort = req.query.sort as string | undefined;
    if (authorId) {
        const rows = await getChirpsByAuthor(authorId);
        return res.status(200).json(rows);
    }
    if (sort && sort === "desc") {
        const rows = await getChirps("desc");
        return res.status(200).json(rows);
    }
    const rows = await getChirps("asc");
    return res.status(200).json(rows);

}

export async function getChripHandler(
    req: Request,
    res: Response
) {
    try {
        let id = req.params.chirpId;
        if (Array.isArray(id)) {
            id = id[0]; // take the first one
        }
        const chirp = await getChrip(id)
        if (!chirp) {
            return res.status(404).json({ error: "Chirp not found" });
        }
        return res.status(200).json(chirp);
    }
    catch (err) {
        console.error("Unexpected error while fetching chirp:", err);
    }

}