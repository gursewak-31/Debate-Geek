import type { Request, Response, NextFunction } from "express";
import * as authServices from "../service/auth-service.js";

export async function signup(req: Request, res: Response, next: NextFunction){
    try{
        const userId = await authServices.signup(req.body);

        res.status(200).json({success: true, msg: "User created successfully !"});
    }catch(error){
        next(error);
    }
}

export async function login(req: Request, res: Response, next: NextFunction){
    try{
        const userId = await authServices.login(req.body);

        res.status(200).json({success: true, msg: "User login successfully !"});
    }catch(error){
        next(error);
    }
}
