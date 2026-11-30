export interface AuthTokens {
  access_token: string;
  refresh_token: string;
}

// شكل مؤكد من الخادم الحقيقي
export interface Session {
  id: number;
  deviceType: string; // نص User-Agent كامل (مقتطع)
  ipAddress: string;
  loginTime: string;
  isCurrent: boolean;
}
