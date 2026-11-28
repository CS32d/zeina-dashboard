import { Outlet } from "react-router";
import { LogOut } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";

export default function DashboardLayout() {
  const { logout, isLoggingOut, user } = useAuth();

  return (
    <div className="flex min-h-dvh">
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b p-4">
          <h1 className="font-bold">Zeina Dashboard</h1>

          <div className="flex items-center gap-4">
            <span>{user?.role}</span>

            <button
              disabled={isLoggingOut}
              onClick={() => void logout().catch(() => undefined)}
              className="flex items-center gap-2 rounded-lg border px-4 py-2 disabled:opacity-50"
            >
              <LogOut size={18} />
              {isLoggingOut ? "Signing out..." : "Logout"}
            </button>
          </div>
        </header>

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
