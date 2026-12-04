import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { usersApi } from "@/services/users.service";
import type { UsersQuery } from "@/types/users.types";

const KEY = ["users"] as const;

export const useUsers = (params: UsersQuery = {}) =>
  useQuery({ queryKey: [...KEY, "list", params], queryFn: () => usersApi.list(params) });

export const useUser = (id: number) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => usersApi.get(id).then((r) => r.data), enabled: id > 0 });

function useInvalidating<TVars>(fn: (v: TVars) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
}

export const useCreateEmployee = () => useInvalidating(usersApi.createEmployee);
export const useUpdateMe = () => useInvalidating(usersApi.updateMe);
export const useActivateUser = () => useInvalidating(usersApi.activate);
export const useDeactivateUser = () => useInvalidating(usersApi.deactivate);
