type ClassValue = string | false | null | undefined | 0;

/** Joins class names and skips falsy values. */
export function cn(...values: ClassValue[]) {
  return values.filter(Boolean).join(" ");
}
