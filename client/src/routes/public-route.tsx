import { getUser, refresh } from "@/api/auth-api";
import PageLoader from "@/components/page/page-loader";
import useAuth from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

export default function PublicRoute(){
    const { user, setUser, token, setToken } = useAuth();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isActive = true;

        async function restore(){
            try{
                let accessToken = token;

                if(!accessToken){
                    accessToken = await refresh();
                    if(isActive) setToken(accessToken);
                }

                const res = await getUser(accessToken);

                if(isActive) {
                    setUser(res.success ? res.user : null); 
                }
            }catch {
                if (isActive) {
                    setUser(null);
                    setToken(null);
                }
            }finally {
                setLoading(false);
            }
        }

        restore();

        return () => {
            isActive = false
        };
    }, []);

    if(loading) return <PageLoader/>
    if(user) return <Navigate to='/' replace />

    return(
        <Outlet/>
    )
}