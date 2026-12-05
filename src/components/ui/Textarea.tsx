import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export default function Textarea({ invalid, className, rows = 4, ...rest }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(
        "w-full resize-none lg:max-[1439px]:h-[10vh] rounded-2xl border border-line bg-white px-4 py-3 text-sm text-ink placeholder:text-taupe focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/30",
        invalid && "!border-danger",
        className,
      )}
      {...rest}
    />
  );
}
