import { cn } from "@/utils/cn";
import placeholder from "@/assets/dashboard/avatar-placeholder.webp";

interface AvatarProps {
  name?: string;
  src?: string | null;
  size?: "sm" | "lg";
  online?: boolean;
  className?: string;
}

export default function Avatar({ name = "", src, size = "sm", online, className }: AvatarProps) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <img
        src={src ?? placeholder}
        alt={name}
        className={cn("rounded-lg object-cover", size === "sm" ? "size-10" : "size-16")}
      />
      {online && (
        <span className="absolute -bottom-0.5 -end-0.5 size-3 rounded-full border-2 border-white bg-success" />
      )}
    </span>
  );
}
