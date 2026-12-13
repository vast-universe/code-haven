import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, History } from "lucide-react";
import { cn } from "cn";

import { RecentDocs } from "@/components/docs/recent-docs";
import { TechBadge } from "@/components/docs/tech-badge";
import { allDocs, countDocs, getTechsByCategory, publishedTechs } from "@/lib/docs";
import { getRecentDocs } from "@/lib/docs-meta";

export const metadata: Metadata = {
  title: "文档",
};

export default function DocsIndexPage() {
  const recent = getRecentDocs(5);

  return (
    <main className="mx-auto w-full max-w-6xl pt-6 pb-10 sm:pt-10">
      <header className="mb-6 flex flex-wrap items-baseline gap-x-4 gap-y-2 sm:mb-8">
        <h1 className="font-heading text-3xl font-semibold">技术笔记</h1>
        <p className="text-sm text-muted-foreground tabular-nums">
          {publishedTechs.length} 个主题 · {allDocs.length} 篇笔记
        </p>
      </header>

      <div
        className={cn(
          recent.length > 0 && "grid gap-6 sm:gap-10 lg:grid-cols-[minmax(0,1fr)_29%] xl:gap-12"
        )}
      >
        <div className="min-w-0 space-y-5 sm:space-y-8">
          {getTechsByCategory().map(({ category, techs }) => (
            <section key={category.id} aria-labelledby={category.id}>
              <div className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 sm:mb-3">
                <h2 id={category.id} className="font-heading text-lg font-semibold">
                  {category.title}
                </h2>
                <p className="hidden text-sm text-muted-foreground sm:block">
                  {category.description}
                </p>
              </div>

              <ul className="grid max-sm:divide-y max-sm:border-t sm:grid-cols-2 sm:gap-4">
                {techs.map((tech) => (
                  <li key={tech.slug}>
                    <Link
                      href={`/docs/${tech.slug}`}
                      className={cn(
                        "group grid h-full grid-cols-[auto_minmax(0,1fr)_auto] content-start items-center gap-x-3 gap-y-1 py-3",
                        "transition-colors outline-none hover:border-foreground/25 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                        "sm:gap-y-3 sm:rounded-lg sm:border sm:bg-card sm:px-5 sm:py-4 sm:text-card-foreground"
                      )}
                    >
                      <TechBadge tech={tech} className="size-9 self-start max-sm:row-span-2" />
                      <span className="font-semibold [overflow-wrap:anywhere]">{tech.title}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground tabular-nums">
                        {countDocs(tech)} 篇
                        <ChevronRight
                          aria-hidden
                          className="size-4 group-hover:text-foreground motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5"
                        />
                      </span>
                      <span className="col-span-2 text-sm text-pretty break-keep text-muted-foreground [overflow-wrap:anywhere] sm:col-span-full sm:leading-6">
                        {tech.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {recent.length > 0 && (
          <aside aria-labelledby="recent-docs" className="min-w-0 lg:border-l lg:pl-8 xl:pl-10">
            <h2
              id="recent-docs"
              className="flex items-center gap-2 font-heading text-lg font-semibold"
            >
              <History aria-hidden className="size-5 text-muted-foreground" />
              最近更新
            </h2>
            <RecentDocs items={recent} layout="stacked" />
          </aside>
        )}
      </div>
    </main>
  );
}
