import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { Button, Card, ConfirmDialog, EmptyState, Field, Input, PageHeader, Spinner } from "@/components/ui";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useSessions, useLogoutSession } from "@/hooks/useAuth";
import { useChangePassword, useLogoutAll, useLogoutOthers, useUpdateProfile } from "@/hooks/useSessionActions";
import { changePasswordSchema } from "@/schemas/auth.schema";
import type { ChangePasswordInput } from "@/schemas/auth.schema";
import { updateMeSchema } from "@/schemas/users.schema";
import type { UpdateMeInput } from "@/schemas/users.schema";
import { formatDate } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { ROLE_LABELS } from "@/features/users/userLabels";

function ProfileCard() {
  const { user } = useAuth();
  const update = useUpdateProfile();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<UpdateMeInput>({
    resolver: zodResolver(updateMeSchema),
    defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "" },
  });

  async function onSubmit(v: UpdateMeInput) {
    try {
      const res = await update.mutateAsync({ name: v.name?.trim() || undefined, phone: v.phone?.trim() || undefined });
      reset({ name: res.data.name, phone: res.data.phone ?? "" });
      toast.success("تم حفظ البيانات");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Card title="البيانات الشخصية">
      <form className="flex flex-col gap-4" onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
        <Field label="البريد الالكتروني" htmlFor="me-email" hint="لا يمكن تغيير البريد">
          <Input id="me-email" value={user?.email ?? ""} readOnly className="ltr-text" />
        </Field>
        <Field label="نوع الحساب" htmlFor="me-role">
          <Input id="me-role" value={user ? ROLE_LABELS[user.role] : ""} readOnly />
        </Field>
        <Field label="الاسم" htmlFor="me-name" error={errors.name?.message}>
          <Input id="me-name" {...register("name")} invalid={!!errors.name} />
        </Field>
        <Field label="رقم الهاتف" htmlFor="me-phone" error={errors.phone?.message}>
          <Input id="me-phone" {...register("phone")} className="ltr-text" />
        </Field>
        <Button type="submit" loading={update.isPending} disabled={!isDirty} className="self-start">
          حفظ
        </Button>
      </form>
    </Card>
  );
}

function PasswordCard() {
  const { user } = useAuth();
  const change = useChangePassword();
  const [confirm, setConfirm] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema), defaultValues: { currentPassword: "", newPassword: "" } });

  // Swagger: PATCH /auth/change-password is "employee only".
  if (user?.role !== "EMPLOYEE") {
    return (
      <Card title="تغيير كلمة السر">
        <p className="text-sm leading-7">تغيير كلمة السر من هنا متاح لحسابات الموظفين فقط حسب واجهة الخادم.</p>
      </Card>
    );
  }

  async function onSubmit(v: ChangePasswordInput) {
    if (v.newPassword !== confirm) return toast.error("تأكيد كلمة السر غير مطابق");
    try {
      await change.mutateAsync(v);
      reset();
      setConfirm("");
      toast.success("تم تغيير كلمة السر وإنهاء الجلسات الأخرى");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Card title="تغيير كلمة السر">
      <form className="flex flex-col gap-4" onSubmit={(e) => void handleSubmit(onSubmit)(e)}>
        <Field label="كلمة السر الحالية" htmlFor="pw-current" error={errors.currentPassword?.message}>
          <Input id="pw-current" type="password" autoComplete="current-password" {...register("currentPassword")} invalid={!!errors.currentPassword} />
        </Field>
        <Field label="كلمة السر الجديدة" htmlFor="pw-new" error={errors.newPassword?.message}>
          <Input id="pw-new" type="password" autoComplete="new-password" {...register("newPassword")} invalid={!!errors.newPassword} />
        </Field>
        <Field label="تأكيد كلمة السر الجديدة" htmlFor="pw-confirm">
          <Input id="pw-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <Button type="submit" loading={change.isPending} className="self-start">
          تغيير كلمة السر
        </Button>
      </form>
    </Card>
  );
}

type Confirming = "others" | "all" | null;

function SessionsCard({ wide = true }: { wide?: boolean }) {
  const { data, isLoading, isError, refetch } = useSessions();
  const logoutOne = useLogoutSession();
  const logoutOthers = useLogoutOthers();
  const logoutAll = useLogoutAll();
  const [confirming, setConfirming] = useState<Confirming>(null);
  const sessions = data ?? [];

  async function endOne(id: number) {
    try {
      await logoutOne.mutateAsync(id);
      toast.success("تم إنهاء الجلسة");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function confirmAction() {
    try {
      if (confirming === "others") {
        const r = await logoutOthers.mutateAsync();
        toast.success(`تم إنهاء ${r.data && typeof r.data === "object" && "revokedSessions" in r.data ? String((r.data as { revokedSessions: number }).revokedSessions) : ""} جلسة أخرى`);
      } else if (confirming === "all") {
        await logoutAll.mutateAsync();
      }
      setConfirming(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Card title="الأجهزة والجلسات" className={wide ? "lg:col-span-2" : undefined}>
      {isLoading ? (
        <Spinner />
      ) : isError ? (
        <EmptyState tone="error" title="تعذر تحميل الجلسات" action={<Button onClick={() => void refetch()}>إعادة المحاولة</Button>} />
      ) : sessions.length === 0 ? (
        <EmptyState title="لا توجد جلسات" />
      ) : (
        <ul className="flex flex-col gap-3">
          {sessions.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line p-4">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-1 break-all text-sm font-bold" dir="ltr">
                  {s.deviceType || "جهاز غير معروف"}
                </p>
                <p className="text-sm text-muted">
                  <span dir="ltr">{s.ipAddress || "-"}</span> | {formatDate(s.loginTime)}
                </p>
              </div>
              {s.isCurrent ? (
                <span className="rounded bg-success px-3 py-0.5 text-xs font-bold text-white">هذا الجهاز</span>
              ) : (
                <Button size="sm" variant="secondary" disabled={logoutOne.isPending} onClick={() => void endOne(s.id)}>
                  إنهاء الجلسة
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => setConfirming("others")} disabled={sessions.length < 2}>
          إنهاء كل الجلسات الأخرى
        </Button>
        <Button variant="danger" onClick={() => setConfirming("all")}>
          تسجيل الخروج من كل الأجهزة
        </Button>
      </div>

      <ConfirmDialog
        open={confirming !== null}
        title={confirming === "all" ? "تسجيل الخروج من كل الأجهزة بما فيها هذا؟" : "إنهاء كل الجلسات الأخرى؟"}
        confirmLabel="تأكيد"
        loading={logoutOthers.isPending || logoutAll.isPending}
        onConfirm={() => void confirmAction()}
        onClose={() => setConfirming(null)}
      />
    </Card>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();
  // Change password is employee-only in swagger, so the card is hidden for the admin
  // and the sessions card sits next to the profile card.
  const isAdmin = user?.role === "ADMIN";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="الإعدادات" />
      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileCard />
        {!isAdmin && <PasswordCard />}
        <SessionsCard wide={!isAdmin} />
      </div>
    </div>
  );
}
