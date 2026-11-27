import type { Request, Response, NextFunction } from "express";
import AppError from "../errors/app-error.js";

export default function handleError(err: Error, req: Request, res: Response, next: NextFunction){
    console.log(err)
    if(err instanceof AppError){
        res.status(err.statusCode).json({
            success: false,
            msg: err.message
        });
        return;
    }

    res.status(500).json({
        success: false,
        msg: "Something went wrong. Please try again later !"
    });
    return;
}