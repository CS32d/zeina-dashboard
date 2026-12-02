import { isAxiosError } from "axios";

/** Turns any thrown value into a short Arabic message for toasts. */
export function getErrorMessage(error: unknown, fallback = "حدث خطأ، حاول مرة أخرى") {
  if (isAxiosError(error)) {
    if (!error.response) return "تعذر الاتصال بالخادم";
    const status = error.response.status;
    if (status === 401) return "انتهت الجلسة، سجّل الدخول من جديد";
    if (status === 403) return "ليست لديك صلاحية لهذا الإجراء";
    if (status === 409) return "هذه القيمة موجودة مسبقاً";
    if (status === 429) return "محاولات كثيرة، حاول لاحقاً";
    const message: unknown = (error.response.data as { message?: unknown } | undefined)?.message;
    if (typeof message === "string" && message) return message;
    if (Array.isArray(message) && typeof message[0] === "string") return message[0];
  }
  return fallback;
}
