import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { itemsApi } from "@/services/items.service";
import type { ItemsQuery } from "@/types/items.types";
import type { UpdateItemInput } from "@/schemas/items.schema";

const KEY = ["items"] as const;

export const useItems = (params: ItemsQuery = {}) =>
  useQuery({ queryKey: [...KEY, "list", params], queryFn: () => itemsApi.list(params) });

export const useItem = (id: number) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => itemsApi.get(id).then((r) => r.data), enabled: id > 0 });

function useInvalidating<TVars>(fn: (v: TVars) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
}

export const useCreateItem = () => useInvalidating(itemsApi.create);
export const useUpdateItem = () =>
  useInvalidating((v: { id: number; data: UpdateItemInput }) => itemsApi.update(v.id, v.data));
export const useUploadItemImage = () =>
  useInvalidating((v: { id: number; file: File }) => itemsApi.uploadImage(v.id, v.file));
export const useDeleteItemImage = () => useInvalidating(itemsApi.deleteImage);
