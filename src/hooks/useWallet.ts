import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { walletApi } from "@/services/wallet.service";
import type { TransactionsQuery } from "@/types/wallet.types";

export const useWallet = () =>
  useQuery({ queryKey: ["wallet", "me"], queryFn: () => walletApi.me().then((r) => r.data) });

export const useTransactions = (params: TransactionsQuery = {}) =>
  useQuery({ queryKey: ["wallet", "transactions", params], queryFn: () => walletApi.transactions(params) });

export function useTopup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: walletApi.topup,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wallet"] }),
  });
}
