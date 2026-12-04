import type { Role } from "@/types/api.types";

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string; // يظهر في profile
}

// استجابة register الحقيقية: data = { message, user } (user بلا isActive)
export interface RegisterResult {
  message: string;
  user: Omit<User, "isActive" | "updatedAt">;
}

export interface UsersQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: Role;
  isActive?: boolean;
  sortBy?: "id" | "name" | "email" | "role" | "createdAt";
  sortOrder?: "asc" | "desc"; // swagger param name
}
