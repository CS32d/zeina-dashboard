import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface CardProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

/** White rounded card with an optional Aref Ruqaa heading. */
export default function Card({ title, children, className }: CardProps) {
  return (
    <section className={cn("rounded-3xl bg-white p-6 shadow-soft", className)}>
      {title && <h2 className="mb-4 font-display text-3xl font-bold">{title}</h2>}
      {children}
    </section>
  );
}
