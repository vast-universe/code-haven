import { Suspense } from "react";
import Link from "next/link";

import { DocsMobileNav } from "@/components/docs/docs-mobile-nav";
import { DocsNav, DocsNavList } from "@/components/docs/docs-nav";
import { DocsSearch } from "@/components/docs/docs-search";
import { ModeToggle } from "@/components/mode-toggle";

// 三栏布局：左侧菜单在这里；中间正文和右侧目录在各文档页里。
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[90rem] items-center gap-2 px-4 md:px-6">
          <DocsMobileNav />
          <div className="flex items-center gap-2 text-sm">
            <Link href="/" className="font-heading font-semibold">
              code-haven
            </Link>
            <span className="text-muted-foreground">/</span>
            <Link
              href="/docs"
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              文档
            </Link>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <DocsSearch />
            <ModeToggle />
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[90rem] flex-1 gap-8 px-4 md:px-6 lg:gap-12">
        <aside className="hidden w-60 shrink-0 md:block">
          <div className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-y-auto py-8 pr-2">
            {/* usePathname 在客户端拿当前路径，用 Suspense 包一层，占位时先显示不带高亮的菜单 */}
            <Suspense fallback={<DocsNavList pathname={null} />}>
              <DocsNav />
            </Suspense>
          </div>
        </aside>
        <main className="min-w-0 flex-1 py-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
