import { request } from "./api-config";
import { isAxiosError } from "axios";

export async function getConversation(){
    try{
        const res = await request.get("/app/conversation");

        return res.data;
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"};
    }
}