import { NextFunction, Request, Response } from "express";
import { config } from "../config/config.js";
export async function requestsCountHandler(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        res.set('Content-Type', 'text/html');
        res.set('charset', 'utf-8');
        res.send(`
        <html>
        <body>
            <h1>Welcome, Chirpy Admin</h1>
            <p>Chirpy has been visited ${config.api.fileserverHits} times!</p>
        </body>
        </html>
        `);
    }
    catch (err) {
        next(err);
    }
}