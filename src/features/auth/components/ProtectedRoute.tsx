import { Navigate, Outlet, useLocation } from "react-router";
import { useAuthStore } from "../store/auth.store";
import { isDashboardUser } from "../hooks/useAuth";
import type { UserRole } from "../types/auth.types";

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
