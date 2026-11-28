export type UserRole = "ADMIN" | "EMPLOYEE" | "CUSTOMER";

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}
