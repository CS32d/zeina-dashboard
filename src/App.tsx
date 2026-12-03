import { Toaster } from "sonner";

import AppProviders from "@/app/AppProviders";
import AuthBootstrap from "@/features/auth/components/AuthBootstrap";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  return (
    <AppProviders>
      <AuthBootstrap />
      <AppRoutes />

      <Toaster
        position="top-right"
        richColors
        closeButton
      />
    </AppProviders>
  );
}
