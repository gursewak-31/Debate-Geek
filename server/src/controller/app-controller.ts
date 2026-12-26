import type { Request, Response, NextFunction } from "express";
import * as appServices from "../service/app-service.js";

export async function getDebates(req: Request, res: Response, next: NextFunction){
    try{
        const debates = await appServices.getDebates(req.userId);

        res.status(200).json({success: true, data: debates});
    }catch(error){
        next(error);
    }
}

export async function getConversation(req: Request, res: Response, next: NextFunction){
    try{
        const debateId = req.params.debateId as string;

        const conversation = await appServices.getConversation(req.userId, debateId);

        res.status(200).json({success: true, data: conversation});
    }catch(error){
        next(error);
    }
}