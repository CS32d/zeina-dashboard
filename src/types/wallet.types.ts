// أرقام المال تأتي نصوصا ("10") من الخادم: حوّلها بـ Number() عند الحساب.
export interface Wallet {
  id: number;
  availableBalance: string;
  heldBalance: string;
}
export interface WalletTransaction {
  id: number;
  type: string; // مثل TOPUP
  amount: string;
  bookingId: number | null;
  createdAt: string;
}
export interface TopupResult extends Wallet {
  transaction: WalletTransaction;
}
export interface TransactionsQuery {
  page?: number;
  limit?: number;
  type?: string;
}
