import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/utils/cn";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  /** Accessible name. Pass the visible title text. */
  label: string;
  children: ReactNode;
  className?: string;
  /** Block closing by backdrop / Escape (while a request is running). */
  locked?: boolean;
}

/** Centered dialog with the gold-edged white card from the designs. */
export default function Modal({ open, onClose, label, children, className, locked }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !locked) onClose();
    }
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, locked, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink/45 p-4 backdrop-blur-[2px] sm:items-center"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !locked) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={cn(
          "my-auto w-full max-w-[31.0625rem] rounded-3xl border-[3px] border-sand bg-white p-6 shadow-soft focus:outline-none sm:p-8 lg:max-[1439px]:p-5",
          className,
        )}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
