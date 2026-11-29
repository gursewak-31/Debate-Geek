import { authContext } from "@/context/auth-context";
import { useContext } from "react";

export default function useAuth(){
    const context = useContext(authContext);

    if(!context){
        throw new Error("user and token only accessbile inside auth provider")
    }

    return context;
}