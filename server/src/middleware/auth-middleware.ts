import type { Request, Response, NextFunction } from "express";
import AppError from "../errors/app-error.js";
import jwt from "jsonwebtoken";
import env from "../config/env.js";

export default function authMiddleware(req: Request, res: Response, next: NextFunction){
    const authorization = req.headers.authorization;
    const match = authorization?.match(/^Bearer\s+(\S+)$/i);
    const token = match?.[1];

    if(!token){
        next(new AppError("Access token not found !", 401));
        return;
    }

    try{
        const decoded = jwt.verify(token, env.jwtAccessSecret);

        if(typeof decoded === "string" || typeof decoded.userId !== "string"){
            throw new AppError("Invalid access token !", 401);
        }

        req.userId = decoded.userId;
        next();
    }catch(error){
        next(error instanceof AppError ? error : new AppError("Invalid or expired access token !", 401));
    }
}
