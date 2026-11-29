// أشكال الاستجابة مفترضة.
export interface PackageItem {
  itemId: number;
  quantity: number;
  [k: string]: unknown;
}
export interface Package {
  id: number;
  name: string;
  description?: string | null;
  installationInstructions?: string | null;
  dailyPrice: number | string;
  imageUrl?: string | null;
  isActive?: boolean;
  items?: PackageItem[];
  [k: string]: unknown;
}
export interface PackagesQuery {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}
