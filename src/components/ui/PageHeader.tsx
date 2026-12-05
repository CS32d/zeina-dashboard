import type { ReactNode } from "react";
import { useNavigate } from "react-router";
import Button from "./Button";

interface PageHeaderProps {
  title: string;
  /** Shows a "رجوع" button at the start of the row (left in RTL). */
  backTo?: string;
  actions?: ReactNode;
}

/** Big Aref Ruqaa page title with an optional back button. */
export default function PageHeader({ title, backTo, actions }: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="font-display text-4xl font-bold leading-tight text-ink sm:text-5xl lg:max-[1439px]:text-4xl">{title}</h1>
      <div className="flex items-center gap-3">
        {actions}
        {backTo && (
          <Button variant="secondary" onClick={() => void navigate(backTo)} className="!h-11 !px-10">
            رجوع
          </Button>
        )}
      </div>
    </div>
  );
}
