import { useEffect } from "react";
import Modal from "./Modal";

interface SuccessDialogProps {
  open: boolean;
  title: string;
  image: string;
  onClose: () => void;
  /** Closes by itself after this many milliseconds. */
  autoCloseMs?: number;
}

/** "تم تفعيل المناسبة" card: picture and a green title, no buttons. */
export default function SuccessDialog({ open, title, image, onClose, autoCloseMs = 2200 }: SuccessDialogProps) {
  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(onClose, autoCloseMs);
    return () => window.clearTimeout(timer);
  }, [open, onClose, autoCloseMs]);

  return (
    <Modal open={open} onClose={onClose} label={title} className="max-w-[29.625rem]">
      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <img src={image} alt="" className="size-32 object-contain" />
        <p role="status" className="font-display text-3xl font-bold text-success">
          {title}
        </p>
      </div>
    </Modal>
  );
}
