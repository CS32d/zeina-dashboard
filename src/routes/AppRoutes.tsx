import { Link, Route, Routes } from "react-router";

import DashboardLayout from "@/layouts/DashboardLayout";
import OverviewPage from "@/features/overview/pages/OverviewPage";
import BookingsPage from "@/features/bookings/pages/BookingsPage";
import ThemesPage from "@/features/themes/pages/ThemesPage";
import CustomersPage from "@/features/customers/pages/CustomersPage";
import InventoryPage from "@/features/inventory/pages/InventoryPage";
import SettingsPage from "@/features/settings/pages/SettingsPage";
import LoginPage from "@/features/auth/pages/LoginPage";
// import ApiPlaygroundPage from "@/features/dev/pages/ApiPlaygroundPage";
import ApiPlaygroundPage from "@/features/dev/pages/ApiPlaygroundPage";
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<DashboardLayout />}>
        <Route index element={<OverviewPage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="themes" element={<ThemesPage />} />
        <Route path="customers" element={<CustomersPage />} />
        <Route path="inventory" element={<InventoryPage />} />
        <Route path="settings" element={<SettingsPage />} />

        <Route
          path="*"
          element={
            <div className="flex min-h-dvh flex-col items-center justify-center gap-4">
              <h1 className="text-6xl font-bold">404</h1>
              <p>Page not found</p>
              <Link to="/" className="underline">
                Back to dashboard
              </Link>
            </div>
          }
        />
      </Route>

      <Route path="login" element={<LoginPage />} />
      <Route path="dev/api" element={<ApiPlaygroundPage />} />
    </Routes>
  );
}
