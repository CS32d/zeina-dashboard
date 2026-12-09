import { isAxiosError } from "axios";

import { translateBackendMessage } from "@/utils/backendMessage";

/** The error body the API sends on every failure. */
interface ApiErrorBody {
  message?: unknown;
  errors?: unknown;
}

function firstString(value: unknown): string | null {
  if (typeof value === "string" && value.trim()) return value;
  if (Array.isArray(value)) {
    const hit = value.find((item) => typeof item === "string" && item.trim());
    return typeof hit === "string" ? hit : null;
  }
  return null;
}

/**
 * Turns any thrown value into a short Arabic message for toasts.
 *
 * The API answers in English: `message` carries the readable reason and
 * `errors` the field details of a validation failure. Both go through
 * translateBackendMessage so the dashboard never shows raw server text; a
 * message that cannot be translated falls back to a sentence about the
 * status code.
 */
export function getErrorMessage(error: unknown, fallback = "حدث خطأ، حاول مرة أخرى") {
  if (!isAxiosError(error)) return fallback;
  if (!error.response) return "تعذر الاتصال بالخادم";

  const status = error.response.status;
  const body = error.response.data as ApiErrorBody | undefined;
  const message = firstString(body?.message);
  const detail = firstString(body?.errors);

  // "Validation failed" says nothing on its own, so the field detail wins.
  const raw = message && !/^validation failed$/i.test(message) ? message : detail ?? message;
  const translated = translateBackendMessage(raw);

  if (translated) return translated;

  // Only the developer console keeps the English wording, so the map above
  // can grow without anyone having to guess what the API said.
  if (import.meta.env.DEV && raw) console.warn("[api] رسالة بلا ترجمة:", raw);

  if (status === 401) return "انتهت الجلسة، سجّل الدخول من جديد";
  if (status === 403) return "ليست لديك صلاحية لهذا الإجراء";
  if (status === 404) return "العنصر المطلوب غير موجود";
  if (status === 409) return "هذه القيمة موجودة مسبقاً";
  if (status === 429) return "محاولات كثيرة، حاول لاحقاً";
  if (status >= 500) return "حدث خطأ في الخادم، حاول لاحقاً";
  return fallback;
}
