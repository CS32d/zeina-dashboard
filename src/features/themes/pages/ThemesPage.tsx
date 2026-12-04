import { Navigate } from "react-router";

/** Themes are the packages: the old /themes route opens the packages page. */
export default function ThemesPage() {
  return <Navigate to="/packages" replace />;
}
