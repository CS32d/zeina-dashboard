import { useEffect } from "react";
import { Route, Routes, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";

import DashboardLayout from "@/layouts/DashboardLayout";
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

import { Button } from "@/components/ui";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { useAuthStore } from "@/features/auth/store/auth.store";

/** Unknown link: the same card language as the rest of the dashboard. */
function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex w-full max-w-[31.0625rem] flex-col items-center gap-4 rounded-3xl border-[3px] border-sand bg-white px-6 py-12 text-center shadow-soft">
        <p className="font-display text-7xl font-bold leading-none text-brand">404</p>
        <h1 className="font-display text-3xl font-bold text-ink">الصفحة غير موجودة</h1>
        <p className="max-w-sm text-sm text-muted">
          الرابط الذي فتحته غير صحيح أو أن الصفحة نُقلت. يمكنك العودة إلى الرئيسية ومتابعة العمل من هناك.
        </p>
        <Button className="mt-2" onClick={() => void navigate("/")}>
          العودة إلى الرئيسية
        </Button>
      </div>
    </div>
  );
}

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

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
