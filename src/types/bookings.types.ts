// Shapes taken from the backend swagger (/docs-json). Money fields are strings.
export type BookingStatus =
  | "PENDING"
  | "ACCEPTED"
  | "REJECTED"
  | "CANCELLED"
  | "IN_PROGRESS"
  | "RETURNED"
  | "COMPLETED";

export type Fulfillment = "DELIVERY" | "SELF_PICKUP";

export interface BookingListItem {
  id: number;
  status: BookingStatus;
  startDate: string;
  endDate: string;
  fulfillment: Fulfillment;
  customer: { id: number; name: string };
  eventType: { id: number; name: string };
  rejectReason: string | null;
  total: string;
  createdAt: string;
}

export interface BookingPricing {
  rentalTotal: string;
  serviceTotal: string;
  insurancePercent: string;
  insuranceAmount: string;
  heldTotal: string;
  cancellationFee: string;
  lateDays: number;
  lateFee: string;
}

export interface BookingLineItem {
  itemId: number;
  name: string;
  quantity: number;
  dailyPrice: string;
}

export interface BookingPackageLine {
  packageId: number;
  name: string;
  dailyPrice: string;
  items: { itemId: number; name: string; quantity: number }[];
}

export interface BookingInspection {
  itemId: number;
  name: string;
  okQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  compensationAmount: string;
  notes: string | null;
}

export interface BookingDetails {
  id: number;
  status: BookingStatus;
  startDate: string;
  endDate: string;
  address: string;
  fulfillment: Fulfillment;
  customer: { id: number; name: string };
  eventType: { id: number; name: string };
  rejectReason: string | null;
  pricing: BookingPricing;
  items: BookingLineItem[];
  packages: BookingPackageLine[];
  inspections: BookingInspection[];
  reviewedAt: string | null;
  deliveredAt: string | null;
  returnedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
}

export interface BookingsQuery {
  page?: number;
  limit?: number;
  sortOrder?: "asc" | "desc";
  status?: BookingStatus;
  from?: string;
  to?: string;
}

export interface InspectionLineInput {
  itemId: number;
  okQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  compensationAmount: number;
  notes?: string;
}

export interface InspectSettlement {
  insuranceAmount: string;
  lateFee: string;
  compensationTotal: string;
  deductedCompensation: string;
  deductedLateFee: string;
  refunded: string;
  uncollected: string;
}
