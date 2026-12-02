import logo from "@/assets/dashboard/logo.svg";
import { cn } from "@/utils/cn";

interface BrandLogoProps {
  className?: string;
}

/** Events Box logo (exported SVG from the design). */
export default function BrandLogo({ className }: BrandLogoProps) {
  return <img src={logo} alt="Events Box" className={cn("h-12 w-auto", className)} />;
}
