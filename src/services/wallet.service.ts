import { api } from "@/services/api";
import { unwrap } from "@/services/unwrap";
import type {
  TopupResult,
  TransactionsQuery,
  Wallet,
  WalletTransaction,
} from "@/types/wallet.types";
import type { TopupInput } from "@/schemas/wallet.schema";

export const walletApi = {
  me: () => unwrap<Wallet>(api.get("/wallet/me")),
  topup: (d: TopupInput) => unwrap<TopupResult>(api.post("/wallet/topup", d)),
  transactions: (params: TransactionsQuery = {}) =>
    unwrap<WalletTransaction[]>(api.get("/wallet/transactions", { params })),
};
