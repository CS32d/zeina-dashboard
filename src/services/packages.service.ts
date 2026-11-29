import { api } from "@/services/api";
import { unwrap } from "@/services/unwrap";
import type { Package, PackagesQuery } from "@/types/packages.types";
import type {
  CreatePackageInput,
  UpdatePackageInput,
} from "@/schemas/packages.schema";

export const packagesApi = {
  list: (params: PackagesQuery = {}) => unwrap<Package[]>(api.get("/packages", { params })),
  get: (id: number) => unwrap<Package>(api.get(`/packages/${id}`)),
  create: (d: CreatePackageInput) => unwrap<Package>(api.post("/packages", d)),
  update: (id: number, d: UpdatePackageInput) => unwrap<Package>(api.patch(`/packages/${id}`, d)),
  uploadImage: (id: number, file: File) => {
    const form = new FormData();
    form.append("image", file);
    return unwrap<Package>(api.post(`/packages/${id}/image`, form, { timeout: 30000 }));
  },
  deleteImage: (id: number) => unwrap<unknown>(api.delete(`/packages/${id}/image`)),
};
