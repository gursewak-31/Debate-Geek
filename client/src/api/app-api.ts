import { request } from "./api-config";
import { isAxiosError } from "axios";

export async function getDebates(){
    try{
        const res = await request.get("/app/debates");

        return res.data;
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"};
    }
}

export async function getConversation(debateId: string){
    try{
        const res = await request.get(`/app/conversation/${debateId}`);

        return res.data;
    }catch(error){
        if(isAxiosError(error)){
            return error.response?.data;
        }
        return {success: false, msg: "Something went wrong !"};
    }
}
