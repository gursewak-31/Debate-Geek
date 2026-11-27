import type { LoginData, SignupData } from "@/types/auth-types";
import { request } from "./api-config";
import { isAxiosError } from "axios";

export async function signup(data: SignupData){
    try{
        let res = await request.post("/auth/signup", data, {headers: {"Content-Type": "application/json"}});

        return res.data;
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"}
    }
}

export async function login(data: LoginData){
    try{
        let res = await request.post("/auth/login", data, {headers: {"Content-Type": "application/json"}});

        return res.data
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"}
    }
}