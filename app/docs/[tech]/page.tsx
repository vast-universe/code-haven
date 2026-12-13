import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { LevelBadge } from "@/components/docs/level-badge";
import { TechBadge } from "@/components/docs/tech-badge";
import {
  countDocs,
  getCategory,
  getLevelGroups,
  getTech,
  levels,
  techs,
} from "@/lib/docs";

export const dynamicParams = false;

export function generateStaticParams() {
  return techs.map((tech) => ({ tech: tech.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[tech]">): Promise<Metadata> {
  const { tech: slug } = await params;
  const tech = getTech(slug);
  if (!tech) return {};
  return { title: tech.title, description: tech.description };
}

// 和文档页一样：不在页面顶层 await params，放进 Suspense 里读取
export default function TechPage({ params }: PageProps<"/docs/[tech]">) {
  return (
    <Suspense fallback={<TechSkeleton />}>
      <TechContent params={params} />
    </Suspense>
  );
}

async function TechContent({
  params,
}: {
  params: PageProps<"/docs/[tech]">["params"];
}) {
  const { tech: slug } = await params;
  const tech = getTech(slug);
  if (!tech) notFound();

  const category = getCategory(tech.category);
  const docCount = countDocs(tech);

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
        <div className="flex items-center gap-4">
          <TechBadge tech={tech} size="lg" />
          <div className="flex flex-col gap-1">
            <h1 className="font-heading text-4xl font-semibold tracking-tight">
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

      {docCount === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">还没有 {tech.title} 的文档</p>
          <p className="mt-2 leading-6">
            在{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono">
              content/docs/{tech.slug}/
            </code>{" "}
            下新建 .mdx 文件，再到{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono">lib/docs.ts</code>{" "}
            里 {tech.title} 的 sections 中登记，这里就会显示出来。
          </p>
        </div>
      ) : (
        getLevelGroups(tech).map((group, index) => (
          <div key={group.level ?? `group-${index}`} className="flex flex-col gap-8">
            {group.level ? (
              <div className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-4">
                <LevelBadge level={group.level} className="w-fit" />
                <p className="text-sm text-muted-foreground">
                  {levels[group.level].description}
                </p>
              </div>
            ) : null}
            {group.sections.map((section) => (
              <section key={section.title} className="flex flex-col gap-4">
                <h2 className="border-b pb-2 font-heading text-xl font-semibold tracking-tight">
                  {section.title}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.items.map((doc) => (
                    <Link
                      key={doc.slug}
                      href={`/docs/${tech.slug}/${doc.slug}`}
                      className="flex flex-col gap-1.5 rounded-xl border p-4 transition-colors hover:bg-muted/50"
                    >
                      <span className="font-medium">{doc.title}</span>
                      <span className="text-sm text-muted-foreground">
                        {doc.description}
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ))
      )}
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
