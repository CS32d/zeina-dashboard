import { api } from "@/services/api";
import { unwrap } from "@/services/unwrap";
import type { Item, ItemsQuery } from "@/types/items.types";
import type { CreateItemInput, UpdateItemInput } from "@/schemas/items.schema";

export const itemsApi = {
  list: (params: ItemsQuery = {}) => unwrap<Item[]>(api.get("/items", { params })),
  get: (id: number) => unwrap<Item>(api.get(`/items/${id}`)),
  create: (d: CreateItemInput) => unwrap<Item>(api.post("/items", d)),
  update: (id: number, d: UpdateItemInput) => unwrap<Item>(api.patch(`/items/${id}`, d)),
  // multipart: الحقل اسمه image. لا تضبط Content-Type يدويا، axios يضيف الـ boundary.
  uploadImage: (id: number, file: File) => {
    const form = new FormData();
    form.append("image", file);
    return unwrap<Item>(api.post(`/items/${id}/image`, form, { timeout: 30000 }));
  },
  deleteImage: (id: number) => unwrap<unknown>(api.delete(`/items/${id}/image`)),
};
