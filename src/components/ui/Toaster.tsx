import type { CSSProperties } from "react";
import { Toaster as SonnerToaster } from "sonner";
import { CircleAlert, CircleCheck, CircleX, Info, Loader2 } from "lucide-react";

import "./toaster.css";

/**
 * Sonner writes its fixed 356px width inline on the container, so the fluid
 * width has to travel back through the same channel.
 */
const fluidWidth = { "--width": "min(23rem, calc(100vw - 2rem))" } as CSSProperties;

/**
 * The one toast host for the dashboard. Sonner keeps the stacking, timing and
 * swipe behaviour; the look (brand maroon, Almarai, RTL, rounded cards) comes
 * from toaster.css so every message matches the rest of the design.
 *
 * The stack sits at the inline end of the layout (bottom-left in RTL), away
 * from the navbar, and every offset is in rem so it follows the root scale.
 */
export default function Toaster() {
  return (
    <SonnerToaster
      dir="rtl"
      position="bottom-left"
      closeButton
      offset="1.25rem"
      mobileOffset="1rem"
      style={fluidWidth}
      toastOptions={{ closeButtonAriaLabel: "إغلاق التنبيه" }}
      icons={{
        success: <CircleCheck aria-hidden="true" />,
        error: <CircleX aria-hidden="true" />,
        warning: <CircleAlert aria-hidden="true" />,
        info: <Info aria-hidden="true" />,
        loading: <Loader2 className="animate-spin" aria-hidden="true" />,
      }}
    />
  );
}
