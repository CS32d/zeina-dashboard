import { cn } from "@/utils/cn";

interface BrandLogoProps {
  className?: string;
  /** Hide the "Events Box" word mark and show the symbol only. */
  compact?: boolean;
}

/**
 * Events Box logo: two interlocked diamonds and the word mark.
 * Inline SVG so it needs no asset. Swap for the exported logo SVG when available.
 */
export default function BrandLogo({ className, compact }: BrandLogoProps) {
  return (
    <span className={cn("inline-flex flex-col items-center leading-none", className)} aria-label="Events Box">
      <svg viewBox="0 0 64 40" className="h-9 w-14" role="img" aria-hidden="true" fill="none" strokeWidth="4.5">
        <path d="M20 4 36 20 20 36 4 20Z" stroke="#702d43" strokeLinejoin="round" />
        <path d="M44 4 60 20 44 36 28 20Z" stroke="#b99a68" strokeLinejoin="round" />
        <path d="M36 20 28 12" stroke="#702d43" strokeLinecap="round" />
      </svg>
      {!compact && <span className="mt-1 font-ui text-[11px] font-bold tracking-wide text-gold">Events Box</span>}
    </span>
  );
}
