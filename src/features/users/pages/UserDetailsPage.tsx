import { useParams, Link } from "react-router";
import { toast } from "sonner";

import { Avatar, Button, Card, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useActivateUser, useDeactivateUser, useUser } from "@/hooks/useUsers";
import { formatDate } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { ROLE_LABELS } from "../userLabels";

function InfoRow({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-line/70 py-3 last:border-0">
      <dt className="font-display text-lg font-bold">{label}:</dt>
      <dd className={ltr ? "ltr-text text-sm" : "text-sm"}>{value}</dd>
    </div>
  );
}

function Summary({ label, value, ltr }: { label: string; value: string; ltr?: boolean }) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1 px-4 py-2 text-center sm:border-s sm:border-line first:sm:border-s-0">
      <dt className="font-display text-2xl font-bold">{label}</dt>
      <dd className={ltr ? "ltr-text text-sm text-muted" : "text-sm text-muted"}>{value}</dd>
    </div>
  );
}

export default function UserDetailsPage() {
  const id = Number(useParams().id);
  const { user: me } = useAuth();
  const { data: user, isLoading, isError, refetch } = useUser(Number.isFinite(id) ? id : 0);
  const activate = useActivateUser();
  const deactivate = useDeactivateUser();

  async function setActive(next: boolean) {
    if (!user) return;
    try {
      await (next ? activate : deactivate).mutateAsync(user.id);
      toast.success(next ? "تم تفعيل الحساب" : "تم تعطيل الحساب");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  // The user record does not expose verification or wallet data yet. Show them when present.
  const extra = (user ?? {}) as Record<string, unknown>;
  const verification = typeof extra.verificationStatus === "string" ? extra.verificationStatus : null;
  const balance = typeof extra.walletBalance === "number" || typeof extra.walletBalance === "string" ? String(extra.walletBalance) : null;
  const verified = verification === "APPROVED";
  const verificationText = verified ? "تم التوثيق" : verification === "PENDING" ? "قيد المراجعة" : verification === "REJECTED" ? "مرفوض" : "غير متوفر";
  const busy = activate.isPending || deactivate.isPending;
  const isSelf = user?.id === me?.id;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="تفاصيل المستخدم" backTo="/users" />

      {isLoading ? (
        <Spinner />
      ) : isError || !user ? (
        <EmptyState
          tone="error"
          title="تعذر تحميل المستخدم"
          action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>}
        />
      ) : (
        <>
          <Card>
            <div className="flex items-center gap-4">
              <Avatar name={user.name} size="lg" online={user.isActive} />
              <div>
                <p className="font-ui text-xl font-bold">{user.name}</p>
                <p className="text-lg text-taupe">{ROLE_LABELS[user.role]}</p>
              </div>
            </div>
            <dl className="mt-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              <Summary label="رقم الهاتف" value={user.phone || "-"} ltr />
              <Summary label="البريد الالكتروني" value={user.email} ltr />
              <Summary label="حالة التوثيق" value={verificationText} />
              <Summary label="تاريخ الانشاء" value={formatDate(user.createdAt)} />
            </dl>
          </Card>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card title="المعلومات الاساسية">
              <dl>
                <InfoRow label="الاسم" value={user.name} />
                <InfoRow label="البريد الالكتروني" value={user.email} ltr />
                <InfoRow label="نوع الحساب" value={ROLE_LABELS[user.role]} />
                <InfoRow label="تاريخ الحساب" value={formatDate(user.createdAt)} />
              </dl>
            </Card>

            <Card title="المحفظة">
              <div className="rounded-2xl border border-brand p-4 text-center">
                <p className="text-brand-line">الرصيد الحالي</p>
                <p className="mt-1 font-body text-3xl font-bold text-taupe">{balance ?? "-"}</p>
              </div>
              <Button variant="secondary" disabled className="mt-4 w-full">
                عرض الحجوزات
              </Button>
            </Card>

            <Card title="توثيق الهوية">
              <div className="rounded-2xl bg-brand-soft p-4 text-center">
                <p className={verified ? "font-display text-2xl font-bold text-success" : "font-display text-2xl font-bold text-taupe"}>
                  {verified ? "تم توثيق الهوية بنجاح" : verificationText}
                </p>
              </div>
              <Link
                to="/verification"
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-2xl border border-brand-line bg-brand-soft font-display font-bold hover:bg-[#e8dce0]"
              >
                عرض الهوية
              </Link>
            </Card>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={!isSelf} title={isSelf ? undefined : "تعديل بيانات مستخدم آخر غير متاح"}>
              تعديل بيانات
            </Button>
            <Button variant="secondary" disabled={user.isActive || busy} onClick={() => void setActive(true)}>
              تفعيل حساب
            </Button>
            <Button variant="secondary" disabled={!user.isActive || isSelf || busy} onClick={() => void setActive(false)}>
              تعطيل حساب
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
