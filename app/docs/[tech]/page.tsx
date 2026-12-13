import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { HashScroller } from "@/components/docs/hash-scroller";
import { LevelBadge } from "@/components/docs/level-badge";
import { TechBadge } from "@/components/docs/tech-badge";
import { countDocs, docKey, getCategory, getLevelGroups, getTech, levels, techs } from "@/lib/docs";

export const dynamicParams = false;

export function generateStaticParams() {
  // 已分享的技术概览地址仍可访问，空主题不出现在导航和搜索引擎里。
  return techs.map((tech) => ({ tech: tech.slug }));
}

export async function generateMetadata({ params }: PageProps<"/docs/[tech]">): Promise<Metadata> {
  const { tech: slug } = await params;
  const tech = getTech(slug);
  if (!tech) return {};
  return {
    title: tech.title,
    description: tech.description,
    robots: countDocs(tech) === 0 ? { index: false } : undefined,
  };
}

// 和文档页一样：不在页面顶层 await params，放进 Suspense 里读取
export default function TechPage({ params }: PageProps<"/docs/[tech]">) {
  return (
    <Suspense fallback={<TechSkeleton />}>
      <TechContent params={params} />
    </Suspense>
  );
}

async function TechContent({ params }: { params: PageProps<"/docs/[tech]">["params"] }) {
  const { tech: slug } = await params;
  const tech = getTech(slug);
  if (!tech) notFound();

  const category = getCategory(tech.category);
  const docCount = countDocs(tech);
  const groups = getLevelGroups(tech);
  if (docCount === 0) {
    return (
      <section className="space-y-5">
        <h1 className="text-3xl font-semibold">{tech.title}</h1>
        {slug === "nodejs" ? (
          <div className="flex flex-col items-start gap-3">
            <Link href="/docs/javascript/node-event-loop" className="hover:underline">
              Node.js 的事件循环
            </Link>
            <Link
              href="/docs/network/interview-network-basics#q-concurrency"
              className="hover:underline"
            >
              Node.js 是单线程的，为什么能处理大量并发连接？
            </Link>
          </div>
        ) : (
          <p className="text-muted-foreground">这个主题还没有发布文章。</p>
        )}
        <Link href="/docs" className="inline-block text-sm underline underline-offset-4">
          查看全部技术文档
        </Link>
      </section>
    );
  }

  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <div className="flex flex-col gap-4">
        <nav
          aria-label="面包屑"
          className="flex items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link href="/docs" className="transition-colors hover:text-foreground">
            文档
          </Link>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground">{tech.title}</span>
        </nav>
        <div className="flex min-w-0 items-center gap-4">
          <TechBadge tech={tech} size="lg" />
          <div className="flex min-w-0 flex-col gap-1">
            <h1 className="font-heading text-3xl font-semibold [overflow-wrap:anywhere] sm:text-4xl">
              {tech.title}
            </h1>
            <p className="text-sm text-muted-foreground">
              {category ? `${category.title} · ` : ""}
              {docCount} 篇文档
            </p>
          </div>
        </div>
        <p className="text-lg text-muted-foreground">{tech.description}</p>
      </div>

      <HashScroller key={slug} />
      {tech.sections.length > 1 && (
        <nav aria-label="分组直达" className="flex flex-wrap gap-2 text-sm">
          {tech.sections
            .filter((section) => section.items.length)
            .map((section) => (
              <a
                key={section.title}
                href={`#${section.title}`}
                className="rounded-md border px-3 py-2 hover:bg-muted"
              >
                {section.title}{" "}
                <span className="ml-1 text-xs text-muted-foreground">{section.items.length}</span>
              </a>
            ))}
        </nav>
      )}
      {slug === "javascript" && (
        <Link href="/docs/browser" className="text-sm text-muted-foreground hover:underline">
          浏览器 API 与渲染原理 →
        </Link>
      )}
      {groups.map((group, index) => (
        <div key={group.level ?? `group-${index}`} className="flex flex-col gap-6">
          {group.level && (
            <div className="flex flex-wrap items-center gap-2">
              <LevelBadge level={group.level} />
              <p className="text-sm text-muted-foreground">{levels[group.level].description}</p>
            </div>
          )}
          {group.sections.map((section) => (
            <details
              id={section.title}
              key={section.title}
              open={index === 0}
              className="group scroll-mt-20 border-b pb-3"
            >
              <summary className="flex cursor-pointer list-none items-center gap-2 py-2 [&::-webkit-details-marker]:hidden">
                <span className="font-heading text-lg font-semibold">{section.title}</span>
                <span className="text-sm text-muted-foreground">{section.items.length}</span>
                <ChevronRight className="ml-auto size-4 transition-transform group-open:rotate-90" />
              </summary>
              <div className="mt-2 grid gap-x-6 sm:grid-cols-2">
                {section.items.map((doc) => (
                  <Link
                    key={doc.slug}
                    href={`/docs/${docKey(tech, section, doc)}`}
                    prefetch={false}
                    className="flex flex-col gap-1 rounded-lg px-2 py-3 hover:bg-muted/60"
                  >
                    <span className="font-medium">{doc.title}</span>
                    <span className="line-clamp-2 text-sm text-muted-foreground">
                      {doc.description}
                    </span>
                  </Link>
                ))}
              </div>
            </details>
          ))}
        </div>
      ))}
    </div>
  );
}

function TechSkeleton() {
  return (
    <div className="flex max-w-3xl animate-pulse flex-col gap-4" aria-hidden>
      <div className="h-4 w-24 rounded bg-muted" />
      <div className="flex items-center gap-4">
        <div className="size-12 rounded-lg bg-muted" />
        <div className="h-10 w-48 rounded-md bg-muted" />
      </div>
      <div className="h-5 w-3/4 rounded bg-muted" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="h-24 rounded-xl bg-muted" />
        <div className="h-24 rounded-xl bg-muted" />
      </div>
    </div>
  );
}
