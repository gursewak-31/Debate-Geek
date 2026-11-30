import type { LoginData, SignupData } from "@/types/auth-types";
import { request } from "./api-config";
import { isAxiosError } from "axios";
import { updateToken } from "@/utils/token-bridge";

export async function signup(data: SignupData){
    try{
        const res = await request.post("/auth/signup", data, {headers: {"Content-Type": "application/json"}});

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
        const res = await request.post("/auth/login", data, {headers: {"Content-Type": "application/json"}});

        return res.data
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"}
    }
}

export async function getUser(accessToken: string){
    try{
        const res = await request.get("/auth/user", {headers: {"Authorization": `Bearer ${accessToken}`}});

        return res.data;
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"}
    }
}

export async function logout(){
    try{
        const res = await request.post("/auth/logout");
        return res.data;
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"};
    }
}

// Share an in-flight refresh call so parallel requests don't rotate the same
// refresh cookie more than once.
let refreshPromise: Promise<string> | null = null;

export async function refresh(){
    if (!refreshPromise) {
        // The server reads the refresh token from the credentialed cookie and
        // returns a new access token for subsequent authenticated requests.
        refreshPromise = request.get("/auth/refresh")
            .then((res) => {
                const newAccessToken = res.data.accessToken;
                updateToken(newAccessToken); // Update the token in the token bridge so that subsequent requests use the new access token
                
                return newAccessToken;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }

    return refreshPromise;
}

export async function test(){
    try{
        const res = await request.get("/auth/test");

        return res.data;
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"}
    }
}
