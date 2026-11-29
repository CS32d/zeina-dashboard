// الأشكال هنا مؤكدة من استجابات الخادم الحقيقي (تجربة 29/11) حيث ذُكر ذلك.
// شكل meta الحقيقي مؤكد من الخادم (القوائم)
export interface PageMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: PageMeta;
}

export type Role = "ADMIN" | "EMPLOYEE" | "CUSTOMER";
