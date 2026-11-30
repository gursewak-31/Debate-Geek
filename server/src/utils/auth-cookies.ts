import type { Response } from "express";

export function setRefreshCookie(res: Response, refreshToken: string){
    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        path: "/auth"
    });
}

export function clearRefreshCookie(res: Response){
    res.clearCookie("refreshToken", {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        path: "/auth"
    });
}
