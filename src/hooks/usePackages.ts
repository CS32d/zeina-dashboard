import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { packagesApi } from "@/services/packages.service";
import type { PackagesQuery } from "@/types/packages.types";
import type { UpdatePackageInput } from "@/schemas/packages.schema";

const KEY = ["packages"] as const;

export const usePackages = (params: PackagesQuery = {}) =>
  useQuery({ queryKey: [...KEY, "list", params], queryFn: () => packagesApi.list(params) });

export const usePackage = (id: number) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => packagesApi.get(id).then((r) => r.data), enabled: id > 0 });

function useInvalidating<TVars>(fn: (v: TVars) => Promise<unknown>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: fn, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) });
}

export const useCreatePackage = () => useInvalidating(packagesApi.create);
export const useUpdatePackage = () =>
  useInvalidating((v: { id: number; data: UpdatePackageInput }) => packagesApi.update(v.id, v.data));
export const useUploadPackageImage = () =>
  useInvalidating((v: { id: number; file: File }) => packagesApi.uploadImage(v.id, v.file));
export const useDeletePackageImage = () => useInvalidating(packagesApi.deleteImage);
