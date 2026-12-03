import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  tone?: "empty" | "error";
}

export default function EmptyState({ title, description, action, tone = "empty" }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
      <Inbox className={tone === "error" ? "size-10 text-danger" : "size-10 text-taupe"} aria-hidden="true" />
      <p className="font-display text-2xl font-bold">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted">{description}</p>}
      {action}
    </div>
  );
}
