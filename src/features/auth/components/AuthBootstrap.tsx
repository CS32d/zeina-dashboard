import { useEffect } from "react";
import { restoreSession } from "../restoreSession";

/** Restores a saved session once when the app starts. Renders nothing. */
export default function AuthBootstrap() {
  useEffect(() => {
    void restoreSession();
  }, []);

  return null;
}
