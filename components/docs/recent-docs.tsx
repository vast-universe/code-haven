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
export function RecentDocs({ items }: { items: RecentDoc[] }) {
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
            <time
              dateTime={lastUpdated}
              className="shrink-0 text-xs text-muted-foreground"
            >
              {dateFormatter.format(new Date(lastUpdated))}
            </time>
            <ArrowRight className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
