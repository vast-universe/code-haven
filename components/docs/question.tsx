import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronRight, Link2 } from "lucide-react";
import { getDoc } from "@/lib/docs";

export function Question({
  id,
  related,
  title,
  hot = false,
  children,
}: {
  id?: string;
  related?: string;
  title: string;
  hot?: boolean;
  children: ReactNode;
}) {
  const lesson = related && getDoc(related);
  return (
    <details
      id={id}
      className="group/question my-3 scroll-mt-24 rounded-lg border data-anchored:border-ring data-anchored:ring-2 data-anchored:ring-ring/25 open:bg-muted/20"
    >
      <summary className="flex cursor-pointer list-none items-start gap-2 rounded-lg px-4 py-3 font-medium outline-none select-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-open/question:rotate-90" />
        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{title}</span>
        {hot && (
          <span className="shrink-0 rounded bg-orange-500/10 px-1.5 py-0.5 text-xs font-medium text-orange-700 dark:text-orange-300">
            高频
          </span>
        )}
      </summary>
      <div className="border-t px-4 py-4 [&>:first-child]:mt-0">{children}</div>
      {id && (
        <div className="flex flex-wrap items-center gap-2 border-t px-4 py-3 text-sm">
          {lesson && (
            <Link
              href={lesson.href}
              prefetch={false}
              className="mr-auto inline-flex items-center gap-1 hover:underline"
            >
              <ArrowUpRight className="size-4 shrink-0" />
              {lesson.title}
            </Link>
          )}
          <a
            href={"#" + id}
            className="rounded-md p-2 hover:bg-muted"
            aria-label={"链接到题目「" + title + "」"}
            title="题目链接"
          >
            <Link2 className="size-4" />
          </a>
        </div>
      )}
    </details>
  );
}
