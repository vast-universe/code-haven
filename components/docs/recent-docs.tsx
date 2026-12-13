import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { TechBadge } from "@/components/docs/tech-badge";
import type { RecentDoc } from "@/lib/docs-meta";

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  month: "long",
  day: "numeric",
  timeZone: "Asia/Shanghai",
});

/** 最近更新列表，首页和文档首页共用 */
export function RecentDocs({
  items,
  layout = "inline",
}: {
  items: RecentDoc[];
  layout?: "inline" | "stacked";
}) {
  if (layout === "stacked") {
    return (
      <ul className="mt-1 divide-y">
        {items.map(({ doc, lastUpdated }) => (
          <li key={doc.key}>
            <Link
              href={doc.href}
              className="group flex flex-col gap-1.5 py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
                {doc.tech.title}
                <time dateTime={lastUpdated} className="shrink-0 tabular-nums">
                  {dateFormatter.format(new Date(lastUpdated))}
                </time>
              </span>
              <span className="text-[0.9375rem] leading-6 font-medium text-pretty underline-offset-4 group-hover:underline">
                {doc.title}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <ul className="flex flex-col">
      {items.map(({ doc, lastUpdated }) => (
        <li key={doc.key}>
          <Link
            href={doc.href}
            className="group flex items-center gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-muted/50"
          >
            <TechBadge tech={doc.tech} size="sm" />
            <span className="min-w-0 flex-1 truncate">
              <span className="text-muted-foreground">{doc.tech.title} › </span>
              {doc.title}
            </span>
            <time dateTime={lastUpdated} className="shrink-0 text-xs text-muted-foreground">
              {dateFormatter.format(new Date(lastUpdated))}
            </time>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
