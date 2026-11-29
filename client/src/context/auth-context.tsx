import { createContext, useState } from "react";
import type { AuthContext, User } from "@/types/auth-types";

export const authContext = createContext<AuthContext | null>(null);

export default function AuthProvider({ children }: {children: React.ReactNode}){
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);

    return (
        <authContext.Provider value = {{user, setUser, token, setToken}}>
            {children}
        </authContext.Provider>
    )
}