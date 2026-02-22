import { NextFunction, Request, Response } from "express";
import { badRequestError } from "./errors/errors.js";
export function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) {
    if (err instanceof badRequestError) {
        console.log(`Error: ${err.message}
        \n ${req.method} - ${req.url}: ${err.errorCode}`);
        res.status(err.errorCode).json({ error: err.message })
    }
    console.log(`Error: ${err.message}
        \n ${req.method} - ${req.url}: ${res.statusCode}`);
    res.status(500).json({ error: "Something went wrong on our end" })
}