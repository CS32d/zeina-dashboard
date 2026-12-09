import AppProviders from "@/app/AppProviders";
import AuthBootstrap from "@/features/auth/components/AuthBootstrap";
import Toaster from "@/components/ui/Toaster";
import AppRoutes from "@/routes/AppRoutes";

export default function App() {
  return (
    <AppProviders>
      <AuthBootstrap />
      <AppRoutes />

      <Toaster />
    </AppProviders>
  );
}
