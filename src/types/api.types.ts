export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  statusCode: number;
  message: string;
  errors?: unknown[];
  timestamp: string;
  path: string;
}
