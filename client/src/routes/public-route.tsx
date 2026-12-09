import useAuth from "@/hooks/useAuth";
import { Navigate, Outlet } from "react-router-dom";
import PageLoader from "@/components/page/page-loader";

export default function PublicRoute() {
  const { user, isLoading } = useAuth();

  if(isLoading) return <PageLoader />;
  if (user) return <Navigate to="/" replace />;

  return <Outlet />;
}
