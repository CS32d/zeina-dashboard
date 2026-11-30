// أشكال الاستجابة مفترضة (المواصفة لا تعرّفها). العميل يرى حقولا عامة فقط، والموظف يرى الحقول التشغيلية.
export interface Item {
  id: number;
  name: string;
  description?: string | null;
  installationInstructions?: string | null;
  dailyPrice: number | string;
  imageUrl?: string | null;
  isActive?: boolean;
  // حقول للموظف فقط
  replacementValue?: number | string;
  deliveryInstallFee?: number | string;
  totalQuantity?: number;
  maintenanceQuantity?: number;
  damagedQuantity?: number;
  [k: string]: unknown;
}
export interface ItemsQuery {
  search?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}
