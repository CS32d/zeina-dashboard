import { api } from "@/services/api";
import { unwrap } from "@/services/unwrap";
import type { RegisterResult, User } from "@/types/users.types";
import type { AuthTokens, Session } from "@/types/auth.types";
import type {
  ChangePasswordInput,
  LoginInput,
  RegisterInput,
} from "@/schemas/auth.schema";

export const authApi = {
  register: (d: RegisterInput) =>
    unwrap<RegisterResult>(api.post("/auth/register", d)),
  login: (d: LoginInput) => unwrap<AuthTokens>(api.post("/auth/login", d)),
  profile: () => unwrap<User>(api.get("/auth/profile")),
  changePassword: (d: ChangePasswordInput) =>
    unwrap<unknown>(api.patch("/auth/change-password", d)),
  logout: () => unwrap<unknown>(api.post("/auth/logout")),
  logoutOthers: () => unwrap<unknown>(api.post("/auth/logout-others")),
  logoutAll: () => unwrap<unknown>(api.post("/auth/logout-all")),
  sessions: () => unwrap<Session[]>(api.get("/auth/sessions")),
  logoutSession: (id: number) =>
    unwrap<unknown>(api.delete(`/auth/sessions/${id}`)),
};
