import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll } from "motion/react";
import type { MotionValue } from "motion/react";
import { Bell, LogOut, Menu, Settings, Warehouse, X } from "lucide-react";
import { NavLink } from "react-router";
import { cn } from "@/utils/cn";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Avatar } from "@/components/ui";
import { useNavbarScroll } from "@/hooks/useNavbarScroll";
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
  { to: "/wallet", label: "محفظة الشركة", adminOnly: true },
  { to: "/customers", label: "العملاء", adminOnly: true },
  { to: "/users", label: "المستخدمون", adminOnly: true },
];

const ROLE_LABEL = { ADMIN: "ادمن", EMPLOYEE: "موظف" } as const;

/**
 * Desktop (lg+): a 2px brand-colored stroke that follows the navbar's bottom
 * border with scroll progress: from the right edge, around the bottom-right
 * rounded corner, along the bottom edge (RTL) and around the bottom-left
 * corner. The SVG covers the border box and the path runs on the border's
 * centerline, so it sits exactly on the navbar edge at any size.
 * ResizeObserver redraws it when the navbar changes size, and it lives inside
 * the navbar so it follows the shrink transform.
 */
function ProgressOutline({
  progress,
  target,
}: {
  progress: MotionValue<number>;
  target: React.RefObject<HTMLElement | null>;
}) {
  const reduceMotion = useReducedMotion();
  const full = useMotionValue(1);
  const [box, setBox] = useState({ w: 0, h: 0, r: 0 });

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    const measure = () => {
      const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      setBox({ w: el.offsetWidth, h: el.offsetHeight, r: radius });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [target]);

  const { w, h } = box;
  if (w < 2 || h < 2) return null;
  // Border centerline: the 1px border sits 0 to 1px inside the border box.
  const x0 = 0.5;
  const x1 = w - 0.5;
  const y1 = h - 0.5;
  const r = Math.max(0, Math.min(box.r, h / 2, w / 2) - 0.5);
  const d = [
    `M ${x1} ${y1 - r}`,
    `A ${r} ${r} 0 0 1 ${x1 - r} ${y1}`,
    `H ${x0 + r}`,
    `A ${r} ${r} 0 0 1 ${x0} ${y1 - r}`,
  ].join(" ");

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${w} ${h}`}
      className="pointer-events-none absolute -inset-px hidden overflow-visible text-brand lg:block"
      style={{ width: "calc(100% + 2px)", height: "calc(100% + 2px)" }}
    >
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        style={{ pathLength: reduceMotion ? full : progress }}
      />
    </svg>
  );
}

export default function DashboardNavbar() {
  const { user, logout, isLoggingOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [focusWithin, setFocusWithin] = useState(false);
  const { scrolled, hidden } = useNavbarScroll();
  const { scrollYProgress } = useScroll();
  const reduceMotion = useReducedMotion();

  // Never hide while a menu is open or focus is inside the navbar.
  const effectiveHidden = hidden && !open && !menuOpen && !focusWithin;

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
    <header className="sticky top-0 z-30 px-4 pt-3 sm:px-8 lg:px-24">
      <div
        ref={barRef}
        onFocusCapture={() => setFocusWithin(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setFocusWithin(false);
          }
        }}
        style={{
          // Transforms only: the reserved header height never changes.
          transform: effectiveHidden
            ? "translateY(calc(-100% - 1.5rem))"
            : scrolled
              ? "scale(0.97)"
              : "scale(1)",
        }}
        className={cn(
          "relative mx-auto max-w-[75rem] rounded-[1.75rem] border border-gold px-4 py-2.5 shadow-sm backdrop-blur-md sm:px-6",
          scrolled ? "bg-cream/95" : "bg-cream/75",
          "transition-[transform,background-color] duration-300 will-change-transform",
        )}
      >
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

        {/* Scroll progress (desktop): follows the navbar's bottom border */}
        <ProgressOutline progress={scrollYProgress} target={barRef} />
      </div>

      {/* Scroll progress (mobile): thin line at the bottom of the screen, fills right to left */}
      <motion.span
        aria-hidden="true"
        style={{ scaleX: reduceMotion ? 1 : scrollYProgress }}
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-0.5 origin-right rounded-full bg-brand lg:hidden"
      />
    </header>
  );
}
