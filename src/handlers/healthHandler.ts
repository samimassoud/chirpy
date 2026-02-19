import { Request, Response } from "express";

export const readinessHandler = async (
    req: Request,
    res: Response
) => {
    res.set('Content-Type', 'text/plain');
    res.set('charset', 'utf-8');
    res.send("200 OK");
}