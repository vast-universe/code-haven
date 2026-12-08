import { cn } from "cn";

import type { Tech } from "@/lib/docs";

const SIZES = {
  xs: "h-4 min-w-4 rounded px-1 text-[9px]",
  sm: "h-6 min-w-6 rounded-md px-1 text-[10px]",
  md: "h-8 min-w-8 rounded-md px-1.5 text-xs",
  lg: "h-12 min-w-12 rounded-lg px-2 text-base",
} as const;

/** 技术的文字徽章，比如 JS、TS，用来区分不同技术 */
export function TechBadge({
  tech,
  size = "md",
  className,
}: {
  tech: Pick<Tech, "badge" | "color">;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-mono leading-none font-bold",
        SIZES[size],
        tech.color,
        className
      )}
    >
      {tech.badge}
    </span>
  );
}
