/**
 * Arabic wording for the messages the Zeina API sends in English.
 *
 * Every error body looks like `{ message, errors? }`: `message` is either a
 * short English sentence written by the service itself (`Item 2: compensation
 * cannot exceed 20.00`) or the generic "Validation failed" with a
 * class-validator list in `errors` (`email must be an email`). The dashboard
 * speaks Arabic only, so a message is translated here before it reaches a
 * toast. Anything still unknown returns null and the caller shows a friendly
 * Arabic sentence, never the raw English.
 */

interface FieldInfo {
  label: string;
  /** Feminine (and non-human plural) labels take a feminine verb. */
  fem?: boolean;
}

/** Backend field names as class-validator writes them in `errors`. */
const FIELDS: Record<string, FieldInfo> = {
  email: { label: "البريد الالكتروني" },
  password: { label: "كلمة السر", fem: true },
  currentPassword: { label: "كلمة السر الحالية", fem: true },
  newPassword: { label: "كلمة السر الجديدة", fem: true },
  refresh_token: { label: "رمز الجلسة" },
  name: { label: "الاسم" },
  phone: { label: "رقم الهاتف" },
  reason: { label: "السبب" },
  rejectReason: { label: "سبب الرفض" },
  amount: { label: "المبلغ" },
  type: { label: "نوع العملية" },
  items: { label: "عناصر الفحص", fem: true },
  itemId: { label: "رقم القطعة" },
  okQuantity: { label: "الكمية السليمة", fem: true },
  damagedQuantity: { label: "الكمية التالفة", fem: true },
  missingQuantity: { label: "الكمية المفقودة", fem: true },
  compensation: { label: "مبلغ التعويض" },
  compensationAmount: { label: "مبلغ التعويض" },
  notes: { label: "الملاحظات", fem: true },
  startDate: { label: "تاريخ البداية" },
  endDate: { label: "تاريخ النهاية" },
  address: { label: "العنوان" },
  fulfillment: { label: "طريقة الاستلام", fem: true },
  status: { label: "الحالة", fem: true },
  role: { label: "الدور" },
  dailyPrice: { label: "سعر التأجير اليومي" },
  replacementValue: { label: "قيمة الاستبدال", fem: true },
  totalQuantity: { label: "الكمية الكلية", fem: true },
  maintenanceQuantity: { label: "الكمية قيد الصيانة", fem: true },
  deliveryInstallFee: { label: "رسوم التركيب والتأجير", fem: true },
  isActive: { label: "حالة التفعيل", fem: true },
  search: { label: "نص البحث" },
  page: { label: "رقم الصفحة" },
  limit: { label: "عدد العناصر" },
};

/** Sentences the API sends verbatim, matched in lower case. */
const PHRASES: Record<string, string> = {
  "validation failed": "تحقق من البيانات المدخلة",
  "invalid email or password": "البريد الالكتروني أو كلمة السر غير صحيحة",
  "invalid credentials": "البريد الالكتروني أو كلمة السر غير صحيحة",
  unauthorized: "انتهت الجلسة، سجّل الدخول من جديد",
  "invalid refresh token": "انتهت الجلسة، سجّل الدخول من جديد",
  forbidden: "ليست لديك صلاحية لهذا الإجراء",
  "forbidden resource": "ليست لديك صلاحية لهذا الإجراء",
  "not found": "العنصر المطلوب غير موجود",
  "too many requests": "محاولات كثيرة، حاول لاحقاً",
  "internal server error": "حدث خطأ في الخادم، حاول لاحقاً",
};

const ARABIC = /[\u0600-\u06FF]/;

const fieldOf = (name: string): FieldInfo => FIELDS[name] ?? { label: name };

/** "يكون" or "تكون", following the field's gender. */
const be = (name: string) => (fieldOf(name).fem ? "تكون" : "يكون");
/** "يزيد" or "تزيد". */
const grow = (name: string) => (fieldOf(name).fem ? "تزيد" : "يزيد");
/** "يتجاوز" or "تتجاوز". */
const pass = (name: string) => (fieldOf(name).fem ? "تتجاوز" : "يتجاوز");
/** "يقل" or "تقل". */
const drop = (name: string) => (fieldOf(name).fem ? "تقل" : "يقل");

type Rule = [RegExp, (match: RegExpMatchArray) => string];

const MONEY = "compensation(?:Amount)?|amount|lateFee|total|refunded|insuranceAmount";

/**
 * English patterns, most specific first. A rule either builds the whole
 * Arabic sentence or delegates the inner part back to translateEnglish.
 */
const RULES: Rule[] = [
  // "Item 2: compensation cannot exceed 20.00" — the service numbers the lines it rejected.
  [
    /^item\s+(\d+)\s*:\s*(.+)$/i,
    (m) => `القطعة (${m[1]}): ${translateEnglish(m[2]) ?? "البيانات المدخلة غير صالحة"}`,
  ],

  // Money limits the service checks itself.
  [
    new RegExp(`^(${MONEY}) (?:cannot|can not) exceed\\s+([\\d.,]+)$`, "i"),
    (m) => `${fieldOf(m[1]).label} لا يمكن أن ${pass(m[1])} ${m[2]} دولاراً`,
  ],
  [
    new RegExp(`^(${MONEY}) must be greater than\\s+([\\d.,]+)$`, "i"),
    (m) => `${fieldOf(m[1]).label} يجب أن ${be(m[1])} أكبر من ${m[2]}`,
  ],
  [
    new RegExp(`^(${MONEY}) must be (?:at least|greater than or equal to)\\s+([\\d.,]+)$`, "i"),
    (m) => `${fieldOf(m[1]).label} يجب أن ${be(m[1])} ${m[2]} أو أكثر`,
  ],
  [/insufficient (?:wallet )?balance/i, () => "الرصيد غير كافٍ لإتمام العملية"],

  // class-validator wording, as returned in `errors`.
  [/^([A-Za-z_][\w.]*) must be an email$/i, () => "صيغة البريد الالكتروني غير صحيحة"],
  [/^([A-Za-z_][\w.]*) should not be empty$/i, (m) => `${fieldOf(m[1]).label} ${fieldOf(m[1]).fem ? "مطلوبة" : "مطلوب"}`],
  [
    /^([A-Za-z_][\w.]*) must be longer than or equal to (\d+) characters?$/i,
    (m) => `${fieldOf(m[1]).label} يجب ألا ${drop(m[1])} عن ${m[2]} أحرف`,
  ],
  [
    /^([A-Za-z_][\w.]*) must be shorter than or equal to (\d+) characters?$/i,
    (m) => `${fieldOf(m[1]).label} يجب ألا ${grow(m[1])} عن ${m[2]} حرفاً`,
  ],
  [
    /^([A-Za-z_][\w.]*) must not be (less|greater) than (\d+)$/i,
    (m) =>
      `${fieldOf(m[1]).label} يجب ألا ${m[2].toLowerCase() === "less" ? drop(m[1]) : grow(m[1])} عن ${m[3]}`,
  ],
  [
    /^([A-Za-z_][\w.]*) must be a positive number$/i,
    (m) => `${fieldOf(m[1]).label} يجب أن ${be(m[1])} رقماً موجباً`,
  ],
  [
    /^([A-Za-z_][\w.]*) must be a number conforming to the specified constraints$/i,
    (m) => `${fieldOf(m[1]).label} يجب أن ${be(m[1])} رقماً`,
  ],
  [
    /^([A-Za-z_][\w.]*) must be one of the following values: .+$/i,
    (m) => `${fieldOf(m[1]).label} يجب أن ${be(m[1])} أحد الخيارات المتاحة`,
  ],
  [
    /^([A-Za-z_][\w.]*) must be a valid ISO 8601 date string$/i,
    (m) => `${fieldOf(m[1]).label}: صيغة التاريخ غير صحيحة`,
  ],
  [/^property ([A-Za-z_][\w.]*) should not exist$/i, (m) => `الحقل ${fieldOf(m[1]).label} غير مسموح`],
  [
    /^([A-Za-z_][\w.]*) must be a (string|number|boolean|date|array|object)$/i,
    (m) => `${fieldOf(m[1]).label}: قيمة غير صالحة`,
  ],
];

/** Fallback for a field the API rejected without saying more. */
const GENERIC_FIELD = /^([A-Za-z_][\w.]*) (?:must|should|cannot|can not) .+$/i;

function translateEnglish(text: string): string | null {
  for (const [pattern, build] of RULES) {
    const match = text.match(pattern);
    if (match) return build(match);
  }

  const phrase = PHRASES[text.toLowerCase()];
  if (phrase) return phrase;

  const field = text.match(GENERIC_FIELD);
  if (field) return `قيمة ${fieldOf(field[1]).label} غير صالحة`;

  return null;
}

/**
 * Arabic version of one backend message, the message itself when it is
 * already Arabic, or null when it cannot be translated.
 */
export function translateBackendMessage(raw: string | null | undefined): string | null {
  const text = (raw ?? "").trim();
  if (!text) return null;
  if (ARABIC.test(text)) return text;
  return translateEnglish(text);
}
