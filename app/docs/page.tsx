import type { Metadata } from "next";
import Link from "next/link";

import { RecentDocs } from "@/components/docs/recent-docs";
import { TechBadge } from "@/components/docs/tech-badge";
import { countDocs, getTechsByCategory } from "@/lib/docs";
import { getRecentDocs } from "@/lib/docs-meta";

export const metadata: Metadata = {
  title: "文档",
};

export default function DocsIndexPage() {
  const recent = getRecentDocs(5);

  return (
    <div className="flex flex-col gap-12 py-10 md:py-14">
      <div className="flex max-w-2xl flex-col gap-3">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">
          技术笔记
        </h1>
        <p className="text-lg text-muted-foreground">
          按方向和技术整理的学习记录。选一个技术进去看，也可以按 ⌘K 搜索全部文档。
        </p>
      </div>

      {getTechsByCategory().map(({ category, techs }) => (
        <section key={category.id} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b pb-2">
            <h2 className="font-heading text-xl font-semibold tracking-tight">
              {category.title}
            </h2>
            <p className="text-sm text-muted-foreground">{category.description}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {techs.map((tech) => {
              const count = countDocs(tech);
              return (
                <Link
                  key={tech.slug}
                  href={`/docs/${tech.slug}`}
                  className="group flex items-start gap-3 rounded-xl border p-4 transition-colors hover:bg-muted/50"
                >
                  <TechBadge tech={tech} />
                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="font-medium">{tech.title}</span>
                    <span className="line-clamp-2 text-sm text-muted-foreground">
                      {tech.description}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {count > 0 ? `${count} 篇` : "暂无文档"}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}

      {recent.length > 0 ? (
        <section className="flex max-w-3xl flex-col gap-4">
          <h2 className="border-b pb-2 font-heading text-xl font-semibold tracking-tight">
            最近更新
          </h2>
          <RecentDocs items={recent} />
        </section>
      ) : null}
    </div>
  );
}
