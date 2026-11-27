import type { Request, Response, NextFunction } from "express";
import { success, type Schema } from "zod";

export default function validateSchema(schema: Schema){
    return (req: Request, res: Response, next: NextFunction) => {
        const reqData = req.body;
        const validate = schema.safeParse(reqData);
        
        if(!validate.success){
            res.status(400).json({
                success: false,
                msg: "Invalid data !"
            });
            return;
        }

        req.body = validate.data;
        next();
    }
}