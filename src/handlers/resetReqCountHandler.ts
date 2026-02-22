import { Request, Response } from "express";
import { config } from "../config/config.js";
export function resetReqCountHandler(
    req: Request,
    res: Response
) {
    config.fileserverHits = 0;
    res.send(`file server hits were reset to 0!`);
}