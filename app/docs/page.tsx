import type { Metadata } from "next";
import Link from "next/link";

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { docSections } from "@/lib/docs";

export const metadata: Metadata = {
  title: "文档",
};

export default function DocsIndexPage() {
  return (
    <div className="flex max-w-3xl flex-col gap-10">
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-4xl font-semibold tracking-tight">
          code-haven 文档
        </h1>
        <p className="text-lg text-muted-foreground">
          文档按分组整理。可以用左侧菜单浏览，也可以按 ⌘K 搜索。
        </p>
      </div>

      {docSections.map((section) => (
        <section key={section.title} className="flex flex-col gap-4">
          <h2 className="border-b pb-2 font-heading text-2xl font-semibold tracking-tight">
            {section.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {section.items.map((doc) => (
              <Link key={doc.slug} href={`/docs/${doc.slug}`} className="group">
                <Card className="h-full transition-colors group-hover:bg-muted/50">
                  <CardHeader>
                    <CardTitle>{doc.title}</CardTitle>
                    <CardDescription>{doc.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
