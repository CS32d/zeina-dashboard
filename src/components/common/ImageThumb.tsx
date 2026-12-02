import { ImageIcon } from "lucide-react";

/** Small framed picture used in table rows. */
export default function ImageThumb({ src, alt }: { src?: string | null; alt: string }) {
  return (
    <span className="inline-flex size-10 items-center justify-center overflow-hidden rounded-lg border border-brand bg-white text-brand">
      {src ? (
        <img src={src} alt={alt} loading="lazy" className="size-full object-cover" />
      ) : (
        <ImageIcon className="size-5" aria-hidden="true" />
      )}
    </span>
  );
}
