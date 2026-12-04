import EmployeeOverview from "../components/EmployeeOverview";
import AdminOverview from "../components/AdminOverview";
import { Link } from "react-router";
import { CalendarHeart, Package, Shapes, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";

const SECTIONS = [
  { to: "/event-types", label: "أنواع المناسبات", hint: "إضافة المناسبات وتفعيلها", icon: CalendarHeart },
  { to: "/items", label: "قطع الديكور", hint: "المخزون والأسعار والصيانة", icon: Shapes },
  { to: "/packages", label: "الباقات", hint: "باقات الديكور ومحتوياتها", icon: Package },
  { to: "/verification", label: "طلبات التوثيق", hint: "مراجعة هويات العملاء", icon: ShieldCheck },
  { to: "/users", label: "المستخدمون", hint: "الحسابات والموظفون", icon: Users, adminOnly: true },
];

function OverviewShortcuts() {
  const { user } = useAuth();
  const sections = SECTIONS.filter((s) => !s.adminOnly || user?.role === "ADMIN");

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="font-display text-4xl font-bold sm:text-5xl">أهلاً {user?.name ?? ""}</h1>
        <p className="mt-2 text-muted">اختر قسماً لإدارته.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map(({ to, label, hint, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-4 rounded-card border border-line bg-white p-5 shadow-card transition-transform hover:-translate-y-0.5 hover:border-brand"
          >
            <span className="flex size-12 items-center justify-center rounded-2xl bg-brand text-white">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <span>
              <span className="block font-display text-xl font-bold group-hover:text-brand">{label}</span>
              <span className="block text-sm text-muted">{hint}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}


export default function OverviewPage() {
  const { user } = useAuth();

  if (user?.role === "ADMIN") {
    return <AdminOverview />;
  }

  if (user?.role === "EMPLOYEE") {
    return <EmployeeOverview />;
  }

  return <OverviewShortcuts />;
}
