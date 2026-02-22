import { Request, Response, NextFunction } from "express";

export const readinessHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        res.set('Content-Type', 'text/plain');
        res.set('charset', 'utf-8');
        res.send("200 OK");
    }
    catch (err) {
        next(err);
    }
}