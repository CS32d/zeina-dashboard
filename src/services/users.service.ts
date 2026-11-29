import { api } from "@/services/api";
import { unwrap } from "@/services/unwrap";
import type { User, UsersQuery } from "@/types/users.types";
import type {
  CreateEmployeeInput,
  UpdateMeInput,
} from "@/schemas/users.schema";

export const usersApi = {
  createEmployee: (d: CreateEmployeeInput) =>
    unwrap<User>(api.post("/users/employees", d)),
  list: (params: UsersQuery = {}) => unwrap<User[]>(api.get("/users", { params })),
  get: (id: number) => unwrap<User>(api.get(`/users/${id}`)),
  updateMe: (d: UpdateMeInput) => unwrap<User>(api.patch("/users/me", d)),
  activate: (id: number) => unwrap<User>(api.patch(`/users/${id}/activate`)),
  deactivate: (id: number) => unwrap<User>(api.patch(`/users/${id}/deactivate`)),
};
