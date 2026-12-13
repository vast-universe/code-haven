import { cn } from "cn";

import { type NavGroup, levels } from "@/lib/docs";

export const LEVEL_STYLES: Record<NavGroup, { dot: string; badge: string }> = {
  basic: {
    dot: "bg-emerald-500",
    badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  advanced: {
    dot: "bg-violet-500",
    badge: "bg-violet-500/10 text-violet-700 dark:text-violet-400",
  },
  source: {
    dot: "bg-sky-500",
    badge: "bg-sky-500/10 text-sky-700 dark:text-sky-400",
  },
  interview: {
    dot: "bg-orange-500",
    badge: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
  },
};

/** 层级的小圆点 */
export function LevelDot({ level, className }: { level: NavGroup; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-1.5 shrink-0 rounded-full",
        LEVEL_STYLES[level].dot,
        className
      )}
    />
  );
}

/** 层级标签：基础 / 进阶 / 源码 / 面试 */
export function LevelBadge({ level, className }: { level: NavGroup; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        LEVEL_STYLES[level].badge,
        className
      )}
    >
      <LevelDot level={level} />
      {levels[level].title}
    </span>
  );
}
