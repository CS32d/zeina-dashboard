import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

export default function Spinner({ className, label = "جارٍ التحميل..." }: { className?: string; label?: string }) {
  return (
    <div role="status" className={cn("flex items-center justify-center gap-3 py-16 text-brand", className)}>
      <Loader2 className="size-6 animate-spin" aria-hidden="true" />
      <span className="font-display text-lg">{label}</span>
    </div>
  );
}
