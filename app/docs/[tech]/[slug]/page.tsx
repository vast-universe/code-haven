import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CalendarDays, ChevronRight } from "lucide-react";

import { HashScroller } from "@/components/docs/hash-scroller";
import { LevelBadge } from "@/components/docs/level-badge";
import { Toc } from "@/components/docs/toc";
import { type DocEntry, allDocs, getAdjacentDocs, getDoc } from "@/lib/docs";
import { getLastUpdated } from "@/lib/docs-meta";

const dateFormatter = new Intl.DateTimeFormat("zh-CN", {
  dateStyle: "long",
  timeZone: "Asia/Shanghai",
});

// 构建时为 lib/docs.ts 里登记的每篇文档预渲染页面。
export const dynamicParams = false;

export function generateStaticParams() {
  return allDocs.map((doc) => ({ tech: doc.section.sourceTech ?? doc.tech.slug, slug: doc.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[tech]/[slug]">): Promise<Metadata> {
  const { tech, slug } = await params;
  const doc = getDoc(`${tech}/${slug}`);
  if (!doc) return {};
  return { title: `${doc.title} - ${doc.tech.title}`, description: doc.description };
}

export default function DocPage({ params }: PageProps<"/docs/[tech]/[slug]">) {
  return (
    <Suspense fallback={<DocSkeleton />}>
      <DocContent params={params} />
    </Suspense>
  );
}

async function DocContent({ params }: { params: PageProps<"/docs/[tech]/[slug]">["params"] }) {
  const { tech, slug } = await params;
  const doc = getDoc(`${tech}/${slug}`);
  if (!doc) notFound();

  const { default: Content } = await import(`@/content/docs/${tech}/${slug}.mdx`);
  const { prev, next } = getAdjacentDocs(doc);
  const articleId = `doc-${doc.tech.slug}-${doc.slug}`;
  const lastUpdated = getLastUpdated(doc.key);

  return (
    <div className="flex gap-12">
      {/* 中间：面包屑 + 标题 + 正文 + 上一篇/下一篇 */}
      <div className="min-w-0 max-w-3xl flex-1">
        <nav
          aria-label="面包屑"
          className="mb-4 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link href="/docs" className="transition-colors hover:text-foreground">
            文档
          </Link>
          <ChevronRight className="size-3.5" />
          <Link href={`/docs/${doc.tech.slug}`} className="transition-colors hover:text-foreground">
            {doc.tech.title}
          </Link>
          <ChevronRight className="size-3.5" />
          <span>{doc.section.title}</span>
          <ChevronRight className="size-3.5" />
          <span className="text-foreground">{doc.title}</span>
        </nav>

        <div className="mb-3 flex gap-2">
          {doc.level && <LevelBadge level={doc.level} />}
          {doc.kind !== "lesson" && <LevelBadge level={doc.kind} />}
        </div>
        <h1 className="scroll-m-20 font-heading text-3xl font-semibold [overflow-wrap:anywhere] sm:text-4xl">
          {doc.title}
        </h1>
        <p className="mt-3 text-lg text-muted-foreground">{doc.description}</p>

        <div className="mt-5 xl:hidden">
          <Toc key={doc.key} articleId={articleId} compact />
        </div>
        <article id={articleId} className="mt-8 [overflow-wrap:anywhere]">
          <Content />
        </article>
        <HashScroller articleId={articleId} />

        {lastUpdated ? (
          <p className="mt-12 flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarDays className="size-4" />
            最后更新于{" "}
            <time dateTime={lastUpdated}>{dateFormatter.format(new Date(lastUpdated))}</time>
          </p>
        ) : null}

        <PrevNext prev={prev} next={next} />
      </div>

      {/* 右侧：本页目录，大屏才显示 */}
      <aside className="hidden w-56 shrink-0 xl:block">
        <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto [overflow-wrap:anywhere]">
          <Toc key={doc.key} articleId={articleId} />
        </div>
      </aside>
    </div>
  );
}

function PrevNext({ prev, next }: { prev?: DocEntry; next?: DocEntry }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="上一篇和下一篇" className="mt-10 grid gap-4 border-t pt-8 sm:grid-cols-2">
      {prev ? (
        <Link
          href={prev.href}
          className="flex flex-col gap-1 rounded-lg border p-4 transition-colors hover:bg-muted/50"
        >
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ArrowLeft className="size-3.5" />
            上一篇
          </span>
          <span className="font-medium">{prev.title}</span>
        </Link>
      ) : null}
      {next ? (
        <Link
          href={next.href}
          className="flex flex-col items-end gap-1 rounded-lg border p-4 text-right transition-colors hover:bg-muted/50 sm:col-start-2"
        >
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            下一篇
            <ArrowRight className="size-3.5" />
          </span>
          <span className="font-medium">{next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}

// 占位骨架：模拟面包屑、标题、正文和右侧目录，减少内容出来时的布局跳动
function DocSkeleton() {
  return (
    <div className="flex animate-pulse gap-12" aria-hidden>
      <div className="flex min-w-0 max-w-3xl flex-1 flex-col gap-4">
        <div className="h-4 w-56 rounded bg-muted" />
        <div className="h-10 w-1/2 rounded-md bg-muted" />
        <div className="h-5 w-3/4 rounded bg-muted" />
        <div className="mt-8 h-4 w-full rounded bg-muted" />
        <div className="h-4 w-11/12 rounded bg-muted" />
        <div className="h-4 w-4/5 rounded bg-muted" />
        <div className="mt-8 h-7 w-1/3 rounded-md bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-3/4 rounded bg-muted" />
      </div>
      <div className="hidden w-56 shrink-0 flex-col gap-3 xl:flex">
        <div className="h-4 w-20 rounded bg-muted" />
        <div className="h-4 w-36 rounded bg-muted" />
        <div className="h-4 w-32 rounded bg-muted" />
        <div className="h-4 w-28 rounded bg-muted" />
      </div>
    </div>
  );
}
