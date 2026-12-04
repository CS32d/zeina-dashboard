export interface EventType {
  id: number;
  name: string;
  isActive: boolean;
  [k: string]: unknown;
}
export interface EventTypesQuery {
  isActive?: boolean;
  page?: number;
  limit?: number;
}
