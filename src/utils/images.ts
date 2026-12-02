/** Picks every picture a record exposes: `images` array first, then `imageUrl`. */
export function getImages(record: { imageUrl?: string | null; images?: unknown }): string[] {
  const fromArray = Array.isArray(record.images)
    ? record.images.filter((v): v is string => typeof v === "string" && v.length > 0)
    : [];
  if (fromArray.length) return fromArray;
  return record.imageUrl ? [record.imageUrl] : [];
}
