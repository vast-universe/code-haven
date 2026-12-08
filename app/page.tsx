import Link from "next/link";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { cn } from "cn";

import { RecentDocs } from "@/components/docs/recent-docs";
import { TechBadge } from "@/components/docs/tech-badge";
import { buttonVariants } from "@/components/ui/button";
import { allDocs, countDocs, getTechsByCategory, techs } from "@/lib/docs";
import { getRecentDocs } from "@/lib/docs-meta";

export default function Home() {
  const groups = getTechsByCategory();
  const recent = getRecentDocs(6);

  return (
    <main className="flex flex-1 flex-col">
      {/* 首屏 */}
      <section className="relative overflow-hidden border-b">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,#000_40%,transparent_100%)]"
        />
        <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center gap-6 px-6 py-20 text-center md:py-28">
          <span className="rounded-full border bg-background px-3 py-1 text-xs text-muted-foreground">
            {techs.length} 个技术 · {allDocs.length} 篇笔记
          </span>
          <h1 className="font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl">
            把学过的技术，
            <br className="hidden sm:block" />
            整理成自己的文档
          </h1>
          <p className="max-w-2xl text-lg text-balance text-muted-foreground">
            code-haven 是我的个人技术笔记，按前端、语言基础、后端、DevOps、AI
            等方向整理，支持全文搜索。
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/docs" className={cn(buttonVariants({ size: "lg" }), "px-4")}>
              开始阅读
              <ArrowRight />
            </Link>
            <Link
              href="/docs/guide/getting-started"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "px-4")}
            >
              <BookOpen />
              使用说明
            </Link>
          </div>
          <p className="flex flex-wrap items-center justify-center gap-1.5 text-sm text-muted-foreground">
            <Search className="size-3.5" />
            随时按
            <kbd className="rounded border bg-muted px-1.5 font-mono text-xs">⌘K</kbd>/
            <kbd className="rounded border bg-muted px-1.5 font-mono text-xs">Ctrl K</kbd>
            搜索全部文档
          </p>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-16 px-6 py-16">
        {/* 按方向浏览 */}
        <section className="flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                按方向浏览
              </h2>
              <p className="text-sm text-muted-foreground">
                参考 roadmap.sh 的分类，点技术进入对应的文档。
              </p>
            </div>
            <Link
              href="/docs"
              className="flex shrink-0 items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              全部文档
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {groups.map(({ category, techs: items }) => (
              <div key={category.id} className="flex flex-col gap-4 rounded-xl border p-5">
                <div className="flex flex-col gap-1">
                  <h3 className="font-medium">{category.title}</h3>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                </div>
                <ul className="flex flex-wrap gap-2">
                  {items.map((tech) => {
                    const count = countDocs(tech);
                    return (
                      <li key={tech.slug}>
                        <Link
                          href={`/docs/${tech.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2 py-1 text-sm transition-colors hover:bg-muted"
                        >
                          <TechBadge tech={tech} size="xs" />
                          {tech.title}
                          {count > 0 ? (
                            <span className="text-xs text-muted-foreground">{count}</span>
                          ) : null}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* 最近更新 */}
        <section className="flex flex-col gap-4">
          <h2 className="font-heading text-2xl font-semibold tracking-tight">最近更新</h2>
          {recent.length > 0 ? (
            <div className="rounded-xl border p-2">
              <RecentDocs items={recent} />
            </div>
          ) : (
            <p className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
              还没有文档，先去写第一篇吧。
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
