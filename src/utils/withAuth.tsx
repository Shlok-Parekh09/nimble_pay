import { useUserInfoQuery } from "@/redux/features/auth/auth.api";
import { Navigate, useLocation } from "react-router";
import type { TRole } from "../types";

export const withAuth = (
  Component: React.ComponentType,
  requiredRoles?: TRole | TRole[]
) => {
  return function AuthWrapper() {
    const location = useLocation();
    const { data: user, isLoading } = useUserInfoQuery();

    if (!isLoading && !user?.data?.email) {
      const destination = !import.meta.env.VITE_BASE_API_URL && /^\/user(?:\/|$)/.test(location.pathname)
        ? "/demo?next=" + encodeURIComponent(location.pathname) : "/";
      return <Navigate to={import.meta.env.VITE_BASE_API_URL ? "/login" : destination} replace />;
    }
    const userRole = user?.data?.role;

    if (!isLoading && requiredRoles && userRole) {
      const allowedRoles = Array.isArray(requiredRoles)
        ? requiredRoles
        : [requiredRoles];
      if (!allowedRoles.includes(userRole)) {
        return <Navigate to="/unauthorized" replace />;
      }
    }

    return <Component />;
  };
};
