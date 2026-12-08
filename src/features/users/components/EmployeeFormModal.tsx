import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

import { Button, Field, Input, Modal } from "@/components/ui";
import { createEmployeeSchema } from "@/schemas/users.schema";
import type { CreateEmployeeInput } from "@/schemas/users.schema";
import { useCreateEmployee } from "@/hooks/useUsers";
import { getErrorMessage } from "@/utils/getErrorMessage";

interface EmployeeFormModalProps {
  open: boolean;
  onClose: () => void;
}

/** "إضافة موظف": name, email and password. Mount it only while it is open. */
export default function EmployeeFormModal({ open, onClose }: EmployeeFormModalProps) {
  const create = useCreateEmployee();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateEmployeeInput>({
    resolver: zodResolver(createEmployeeSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  async function onSubmit(values: CreateEmployeeInput) {
    try {
      await create.mutateAsync({ ...values, name: values.name.trim(), email: values.email.trim() });
      toast.success("تمت إضافة الموظف");
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Modal open={open} onClose={onClose} label="إضافة موظف" locked={create.isPending}>
      <form onSubmit={(e) => void handleSubmit(onSubmit)(e)} noValidate className="flex flex-col gap-5">
        <h2 className="text-center font-display text-4xl font-bold lg:max-[1439px]:text-3xl">إضافة موظف</h2>

        <Field label="اسم" htmlFor="emp-name" error={errors.name?.message}>
          <Input id="emp-name" placeholder="ادخل الاسم" autoComplete="off" invalid={!!errors.name} {...register("name")} />
        </Field>

        <Field label="البريد الالكتروني" htmlFor="emp-email" error={errors.email?.message}>
          <Input
            id="emp-email"
            type="email"
            autoComplete="off"
            placeholder="ادخل البريد الالكتروني"
            className="ltr-text text-start"
            invalid={!!errors.email}
            {...register("email")}
          />
        </Field>

        <Field label="كلمة سر" htmlFor="emp-password" error={errors.password?.message}>
          <div className="relative">
            <Input
              id="emp-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="ادخل كلمة السر"
              className="ltr-text text-start ps-11"
              invalid={!!errors.password}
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

        <div className="mt-2 flex items-center justify-center gap-4">
          <Button type="submit" loading={create.isPending} className="min-w-36">
            إضافة
          </Button>
          <Button variant="secondary" disabled={create.isPending} onClick={onClose} className="min-w-36">
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
}
