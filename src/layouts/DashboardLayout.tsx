import { Outlet } from "react-router";
import DashboardFooter from "@/components/common/DashboardFooter";
import DashboardNavbar from "@/components/common/DashboardNavbar";
import FloralDecor from "@/components/common/FloralDecor";

/**
 * Shell for every protected page: floral background, top navigation
 * (replaces the old plain header), page content, maroon footer.
 */
export default function DashboardLayout() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-cream">
      <FloralDecor />
      <DashboardNavbar />

      <main className="relative z-10 mx-auto w-full max-w-[85.5rem] flex-1 px-4 pb-8 pt-10 sm:px-8 lg:max-[1439px]:pb-6 lg:max-[1439px]:pt-6">
        <Outlet />
      </main>

      <DashboardFooter />
    </div>
  );
}
