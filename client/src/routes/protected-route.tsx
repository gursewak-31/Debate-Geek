import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { getUser, refresh } from "@/api/auth-api";
import useAuth from "@/hooks/useAuth";
import PageLoader from "@/components/page/page-loader";
import { setTokenHandlers } from "@/utils/token-bridge";

export default function ProtectedRoute() {
  const { user, setUser, token, setToken } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    setTokenHandlers(
        () => token,
        (newToken) => setToken(newToken)
    );
  }, [token]);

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

  if (isLoading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}
