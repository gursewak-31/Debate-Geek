import { useEffect } from "react";
import { Navigate, Outlet } from "react-router-dom";
import useAuth from "@/hooks/useAuth";
import PageLoader from "@/components/page/page-loader";
import { setTokenHandlers } from "@/utils/token-bridge";

export default function ProtectedRoute() {
  const { user, token, setToken, isLoading } = useAuth();
  
  // set up token handlers so that the token can be accessed and updated from outsite the Component tree
  useEffect(() => {
    setTokenHandlers(
        () => token,
        (newToken) => setToken(newToken)
    );
  }, [token]);

  if (isLoading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}
