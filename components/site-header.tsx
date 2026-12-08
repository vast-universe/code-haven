import { Suspense } from "react";
import Link from "next/link";
import { Terminal } from "lucide-react";

import { DocsMobileNav } from "@/components/docs/docs-mobile-nav";
import { DocsSearch } from "@/components/docs/docs-search";
import { ModeToggle } from "@/components/mode-toggle";
import { SiteNav, SiteNavLinks } from "@/components/site-nav";

/**
 * 全站顶栏：在根布局里挂载，首页和文档页共用。
 * 高度固定 3.5rem（h-14），文档页的左侧菜单、右侧目录用 top-14 贴在它下面。
 */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center gap-2 px-4 md:px-6">
        <DocsMobileNav />

        <Link
          href="/"
          className="flex items-center gap-2 font-heading text-sm font-semibold"
        >
          <span className="inline-flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Terminal className="size-4" />
          </span>
          code-haven
        </Link>

        <div className="ml-4 hidden md:block">
          <Suspense fallback={<SiteNavLinks pathname={null} />}>
            <SiteNav />
          </Suspense>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <DocsSearch />
          <ModeToggle />
        </div>
      </div>
    </header>
  );
}
