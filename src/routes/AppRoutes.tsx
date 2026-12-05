import { useEffect } from "react";
import { Link, Route, Routes } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import DashboardLayout from "@/layouts/DashboardLayout";
import VerificationPage from "@/features/verification/pages/VerificationPage";
import OverviewPage from "@/features/overview/pages/OverviewPage";
import BookingsPage from "@/features/bookings/pages/BookingsPage";
import BookingDetailsPage from "@/features/bookings/pages/BookingDetailsPage";
import ThemesPage from "@/features/themes/pages/ThemesPage";
import CustomersPage from "@/features/customers/pages/CustomersPage";
import InventoryPage from "@/features/inventory/pages/InventoryPage";
import SettingsPage from "@/features/settings/pages/SettingsPage";
import LoginPage from "@/features/auth/pages/LoginPage";
import EventTypesPage from "@/features/event-types/pages/EventTypesPage";
import ItemsPage from "@/features/items/pages/ItemsPage";
import ItemDetailsPage from "@/features/items/pages/ItemDetailsPage";
import PackagesPage from "@/features/packages/pages/PackagesPage";
import PackageDetailsPage from "@/features/packages/pages/PackageDetailsPage";
import UsersPage from "@/features/users/pages/UsersPage";
import UserDetailsPage from "@/features/users/pages/UserDetailsPage";
import WalletPage from "@/features/wallet/pages/WalletPage";

import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { useAuthStore } from "@/features/auth/store/auth.store";

export default function AppRoutes() {
  const queryClient = useQueryClient();

  useEffect(() => {
    return useAuthStore.subscribe((state, previousState) => {
      if (state.sessionVersion !== previousState.sessionVersion) {
        queryClient.removeQueries();
      }
    });
  }, [queryClient]);

  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="bookings" element={<BookingsPage />} />
          <Route path="bookings/:id" element={<BookingDetailsPage />} />
          <Route path="themes" element={<ThemesPage />} />
          <Route path="inventory" element={<InventoryPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="verification" element={<VerificationPage />} />
          <Route path="event-types" element={<EventTypesPage />} />
          <Route path="items" element={<ItemsPage />} />
          <Route path="items/:id" element={<ItemDetailsPage />} />
          <Route path="packages" element={<PackagesPage />} />
          <Route path="packages/:id" element={<PackageDetailsPage />} />

          <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
            <Route path="wallet" element={<WalletPage />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="users" element={<UsersPage />} />
            <Route path="users/:id" element={<UserDetailsPage />} />
          </Route>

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
      </Route>
    </Routes>
  );
}
