import { useEffect, useRef, useState } from "react";
import { Bell, LogOut, Menu, Settings, Warehouse, X } from "lucide-react";
import { NavLink } from "react-router";
import { cn } from "@/utils/cn";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Avatar } from "@/components/ui";
import BrandLogo from "./BrandLogo";

interface NavItem {
  to: string;
  label: string;
  end?: boolean;
  adminOnly?: boolean;
}

/** Order follows the design, right to left. */
const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "الرئيسية", end: true },
  { to: "/event-types", label: "أنواع المناسبات" },
  { to: "/items", label: "قطع الديكور" },
  { to: "/packages", label: "الباقات" },
  { to: "/bookings", label: "الحجوزات" },
  { to: "/verification", label: "طلبات التوثيق" },
  { to: "/wallet", label: "المحفظة", adminOnly: true },
  { to: "/customers", label: "العملاء", adminOnly: true },
  { to: "/users", label: "المستخدمون", adminOnly: true },
];

const ROLE_LABEL = { ADMIN: "ادمن", EMPLOYEE: "موظف" } as const;

export default function DashboardNavbar() {
  const { user, logout, isLoggingOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const items = NAV_ITEMS.filter((item) => !item.adminOnly || user?.role === "ADMIN");

  useEffect(() => {
    if (!menuOpen) return;
    function onDown(event: MouseEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "rounded-lg px-4 py-2 font-display text-base font-bold transition-colors",
      isActive ? "bg-brand text-white" : "text-ink hover:bg-brand-soft",
    );

  return (
    <header className="relative z-30 px-4 pt-3 sm:px-8 lg:px-24">
      <div className="mx-auto max-w-[75rem] rounded-[1.75rem] border border-gold bg-cream/95 px-4 py-2.5 shadow-sm backdrop-blur sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <NavLink to="/" aria-label="Events Box">
            <BrandLogo />
          </NavLink>

          <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-2 lg:flex">
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="الإشعارات"
              className="relative rounded-full p-2 text-ink hover:bg-brand-soft"
            >
              <Bell className="size-5" aria-hidden="true" />
              <span className="absolute end-1 top-1 size-2 rounded-full bg-brand-line" />
            </button>

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-xl p-1 hover:bg-brand-soft"
              >
                <Avatar name={user?.name} online />
                <span className="hidden text-start leading-tight sm:block">
                  <span className="block font-ui text-sm font-bold">{user?.name ?? "-"}</span>
                  <span className="block text-xs text-muted">
                    {user ? ROLE_LABEL[user.role as keyof typeof ROLE_LABEL] ?? user.role : ""}
                  </span>
                </span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute end-0 top-full z-40 mt-2 w-48 rounded-xl border border-line bg-white p-1 shadow-soft"
                >
                  {[
                    { to: "/inventory", label: "المخزون", Icon: Warehouse },
                    { to: "/settings", label: "الإعدادات", Icon: Settings },
                  ].map(({ to, label, Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      role="menuitem"
                      onClick={() => setMenuOpen(false)}
                      className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-brand-soft"
                    >
                      <Icon className="size-4" aria-hidden="true" />
                      {label}
                    </NavLink>
                  ))}
                  <button
                    type="button"
                    role="menuitem"
                    disabled={isLoggingOut}
                    onClick={() => void logout().catch(() => undefined)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-brand-soft disabled:opacity-50"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {isLoggingOut ? "جارٍ الخروج..." : "تسجيل الخروج"}
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="rounded-lg p-2 hover:bg-brand-soft lg:hidden"
            >
              {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {open && (
          <nav aria-label="التنقل الرئيسي" className="mt-3 grid gap-1 border-t border-line pt-3 lg:hidden">
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass} onClick={() => setOpen(false)}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}
