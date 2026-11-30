import type { ApiResponse } from "@/types/api.types";

/** يحوّل وعد axios إلى جسم الاستجابة {success,data,meta} */
export const unwrap = <T>(p: Promise<{ data: ApiResponse<T> }>) =>
  p.then((r) => r.data);

/** معاملات الصفحات المشتركة بين القوائم */
export interface PageQuery {
  page?: number;
  limit?: number;
}
