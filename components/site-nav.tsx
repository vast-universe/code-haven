"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

const LINKS = [
  {
    href: "/docs",
    label: "文档",
    isActive: (p: string) => p.startsWith("/docs") && !p.startsWith("/docs/guide"),
  },
  {
    href: "/docs/guide",
    label: "使用说明",
    isActive: (p: string) => p.startsWith("/docs/guide"),
  },
];

/** 顶栏导航：根据当前地址高亮 */
export function SiteNav() {
  const pathname = usePathname();
  return <SiteNavLinks pathname={pathname} />;
}

/** 不依赖当前地址的导航，也用作 Suspense 的占位 */
export function SiteNavLinks({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="主导航" className="flex items-center gap-1 text-sm">
      {LINKS.map((link) => {
        const active = pathname ? link.isActive(pathname) : false;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-muted-foreground transition-colors hover:text-foreground",
              active && "font-medium text-foreground"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
