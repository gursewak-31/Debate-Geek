import type { Request, Response, NextFunction } from "express";
import * as authServices from "../service/auth-service.js";
import { clearRefreshCookie, setRefreshCookie } from "../utils/auth-cookies.js";
import AppError from "../errors/app-error.js";

export async function signup(req: Request, res: Response, next: NextFunction){
    try{
        const {accessToken, refreshToken, user} = await authServices.signup(req.body);

        setRefreshCookie(res, refreshToken);
        res.status(201).json({success: true, msg: "User created successfully !", accessToken, user});
    }catch(error){
        next(error);
    }
}

export async function login(req: Request, res: Response, next: NextFunction){
    try{
        const { accessToken, refreshToken, user } = await authServices.login(req.body);

        setRefreshCookie(res, refreshToken);
        res.status(200).json({success: true, msg: "User login successfully !", accessToken, user});
    }catch(error){
        next(error);
    }
}

export async function getUser(req: Request, res: Response, next: NextFunction){
    try{
        const user = await authServices.getUser(req.userId);

        res.status(200).json({success: true, msg: "user found !", user: user});
    }catch(error){
        next(error);
    }
}

export async function refresh(req: Request, res: Response, next: NextFunction){
    try{
        const refreshToken = req.cookies.refreshToken;

        if(typeof refreshToken !== "string" || refreshToken.length === 0){
            throw new AppError("Refresh token is required !", 401);
        }

        const newAccessToken = await authServices.refresh(refreshToken);

        res.status(200).json({success: true, msg: "Access token refreshed successfully !", accessToken: newAccessToken});
    }catch(error){
        next(error);
    }
}

export async function logout(req: Request, res: Response, next: NextFunction){
    try{
        const refreshToken = req.cookies.refreshToken;

        await authServices.logout(refreshToken);
        
        clearRefreshCookie(res);
        res.status(200).json({success: true, msg: "Logged out successfully !"});
    }catch(error){
        next(error);
    }
}
