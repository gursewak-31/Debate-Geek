import type { Request, Response, NextFunction } from "express";
import * as appServices from "../service/app-service.js";

export async function getConversation(req: Request, res: Response, next: NextFunction){
    try{
        const conversation = await appServices.getConversation(req.userId);

        res.status(200).json({success: true, data: conversation});
    }catch(error){
        next(error);
    }
}