import { Request, Response, NextFunction } from "express";

export function middlewareLogResponses(
    req: Request,
    res: Response,
    next: NextFunction,
) {
    // 1. Set up the observer
    res.on("finish", async () => {
        if (res.statusCode >= 300) {
            // This will run much later, once the response is sent!
            console.log(`[NON-OK] ${req.method} ${req.url} - Status: ${res.statusCode}`);
        }
    });
    // 2. Tell the request to keep moving
    next();
}