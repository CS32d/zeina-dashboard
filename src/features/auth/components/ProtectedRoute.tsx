import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "../store/auth.store";
import { isDashboardUser } from "../hooks/useAuth";
import type { UserRole } from "../types/auth.types";
import { Spinner } from "@/components/ui";

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({
  allowedRoles = ["ADMIN", "EMPLOYEE"],
}: ProtectedRouteProps) {
  const location = useLocation();

  const user = useAuthStore((state) => state.user);

  const isAuthenticated = useAuthStore(
    (state) => state.isAuthenticated
  );

  const isRestoring = useAuthStore((state) => state.isRestoring);

  if (isRestoring) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!isAuthenticated || !isDashboardUser(user)) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold">403</h1>
          <p>You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return <Outlet />;
}
