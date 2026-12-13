import { createContext, useState, useEffect } from "react";
import type { AuthContext, User } from "@/types/auth-types";
import { getUser, refresh } from "@/api/auth-api";

export const authContext = createContext<AuthContext | null>(null);

export default function AuthProvider({ children }: {children: React.ReactNode}){
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isActive = true;
    
        async function loadUser(){
            try {
                let accessToken = token;
    
                if (!accessToken) { // if not access token then try to refresh it
                    accessToken = await refresh();
                    if (isActive) setToken(accessToken);
                }
    
                const res = await getUser(accessToken);

                if(!res.success || !res.user)
                    throw new Error("Failed to fetch user data");
    
                if (isActive) setUser(res.success ? res.user : null);
            } catch {
                if (isActive) {
                    setUser(null);
                    setToken(null);
                }
            } finally {
                if (isActive) setIsLoading(false);
            }
        }
    
        loadUser();
    
        return () => {
          isActive = false;
        };
      }, []);

    return (
        <authContext.Provider value = {{user, setUser, token, setToken, isLoading, setIsLoading}}>
            {children}
        </authContext.Provider>
    )
}