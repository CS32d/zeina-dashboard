import Modal from "./Modal";
import Button from "./Button";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  confirmLabel: string;
  image?: string;
  loading?: boolean;
  tone?: "danger" | "default";
  onConfirm: () => void;
  onClose: () => void;
}

/** "هل تريد حذف ...؟" card with a picture, a confirm and a cancel button. */
export default function ConfirmDialog({
  open,
  title,
  confirmLabel,
  image,
  loading,
  tone = "danger",
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} label={title} locked={loading} className="max-w-[29.625rem]">
      <div className="flex flex-col items-center gap-5 text-center">
        {image && <img src={image} alt="" className="h-28 w-auto object-contain" />}
        <h2
          className={
            tone === "danger"
              ? "font-display text-4xl font-bold leading-snug text-rose"
              : "font-display text-4xl font-bold leading-snug text-success"
          }
        >
          {title}
        </h2>
        <div className="mt-2 flex w-full items-center justify-center gap-4">
          <Button className="min-w-36 flex-1" loading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
          <Button variant="secondary" className="min-w-36 flex-1" disabled={loading} onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </div>
    </Modal>
  );
}
