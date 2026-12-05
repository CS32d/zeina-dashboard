import { useState } from "react";
import { Navigate } from "react-router";
import axios from "axios";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Mail } from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import { loginSchema } from "@/schemas/auth.schema";
import type { LoginInput } from "@/schemas/auth.schema";
import { Button, Field, Input } from "@/components/ui";
import BrandLogo from "@/components/common/BrandLogo";
import FloralDecor from "@/components/common/FloralDecor";
import DashboardFooter from "@/components/common/DashboardFooter";
import showcase from "@/assets/dashboard/login-showcase.webp";

function loginErrorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    if (status === 401) return "البريد الإلكتروني أو كلمة السر غير صحيحة";
    if (status === 403) return "هذا الحساب لا يملك صلاحية الدخول إلى لوحة التحكم";
    if (status === 429) return "محاولات كثيرة، حاول لاحقاً";
    if (!error.response) return "تعذر الاتصال بالخادم";
    return "فشل تسجيل الدخول، حاول مرة أخرى";
  }
  if (error instanceof Error && error.message === "Dashboard access denied") {
    return "هذا الحساب لا يملك صلاحية الدخول إلى لوحة التحكم";
  }
  return "حدث خطأ، حاول مرة أخرى";
}

export default function LoginPage() {
  const { login, isAuthenticated, isLoggingIn, user } = useAuth();
  const [serverError, setServerError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  async function onSubmit(values: LoginInput) {
    if (isLoggingIn) return;
    setServerError("");

    try {
      await login({ email: values.email.trim(), password: values.password });
      resetField("password");
    } catch (error: unknown) {
      setServerError(loginErrorMessage(error));
    }
  }

  if (isAuthenticated && user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip bg-cream">
      <FloralDecor />

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="grid w-full max-w-[62.5rem] overflow-hidden rounded-3xl border-2 border-sand bg-white shadow-soft md:grid-cols-[1fr_1.05fr]">
          <form
            onSubmit={(event) => void handleSubmit(onSubmit)(event)}
            noValidate
            className="flex flex-col justify-center gap-5 px-6 py-10 sm:px-12 md:order-1"
          >
            <div className="flex flex-col items-center gap-2">
              <BrandLogo />
              <h1 className="font-display text-5xl font-bold leading-tight">تسجيل دخول</h1>
            </div>

            <Field label="بريد الكتروني" htmlFor="email" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="ادخل البريد الالكتروني"
                disabled={isLoggingIn}
                invalid={!!errors.email}
                icon={<Mail className="size-5" aria-hidden="true" />}
                className="ltr-text text-start"
                {...register("email")}
              />
            </Field>

            <Field label="كلمة السر" htmlFor="password" error={errors.password?.message}>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="ادخل كلمة السر"
                  disabled={isLoggingIn}
                  invalid={!!errors.password}
                  className="ltr-text text-start ps-11"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "إخفاء كلمة السر" : "إظهار كلمة السر"}
                  className="absolute inset-y-0 start-4 flex items-center text-brand"
                >
                  {showPassword ? <EyeOff className="size-5" aria-hidden="true" /> : <Eye className="size-5" aria-hidden="true" />}
                </button>
              </div>
            </Field>

            {serverError && (
              <p role="alert" className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
                {serverError}
              </p>
            )}

            <Button type="submit" loading={isLoggingIn} className="w-full">
              تسجيل دخول
            </Button>
          </form>

          <div className="relative hidden min-h-[32.5rem] md:order-2 md:block">
            <img src={showcase} alt="" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </main>

      <DashboardFooter />
    </div>
  );
}
