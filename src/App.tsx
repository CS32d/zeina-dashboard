import { Toaster } from "sonner";

import AppProviders from "@/app/AppProviders";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  return (
    <AppProviders>
      <AppRoutes />

      <Toaster
        position="top-right"
        richColors
        closeButton
      />
    </AppProviders>
  );
}
