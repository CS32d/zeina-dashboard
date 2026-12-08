import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/utils/cn";
import { controlClass } from "./controlClass";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
  invalid?: boolean;
}

/** Text input. `icon` sits at the end of the field (left side in RTL). */
export default function Input({ icon, invalid, className, ...rest }: InputProps) {
  return (
    <div className="relative">
      <input
        aria-invalid={invalid || undefined}
        className={cn(controlClass, "h-12 lg:max-[1439px]:h-[clamp(2.25rem,5.4vh,2.5rem)]", !!icon && "pe-4 ps-11", invalid && "!border-danger", className)}
        {...rest}
      />
      {icon && (
        <span className="pointer-events-none absolute inset-y-0 start-4 flex items-center text-brand">
          {icon}
        </span>
      )}
    </div>
  );
}
