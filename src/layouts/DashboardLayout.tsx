import { Outlet } from "react-router";

export default function DashboardLayout() {
  return (
    <div className="flex min-h-dvh">
      {/* Sidebar */}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}

        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
