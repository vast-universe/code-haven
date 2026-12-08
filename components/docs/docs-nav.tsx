"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Collapsible } from "radix-ui";
import { cn } from "cn";

import { docSections } from "@/lib/docs";

type NavProps = {
  /** 点击链接后的回调，移动端抽屉用它来关闭 */
  onNavigate?: () => void;
};

/** 左侧菜单：根据当前路径高亮所在文档 */
export function DocsNav({ onNavigate }: NavProps) {
  const pathname = usePathname();
  return <DocsNavList pathname={pathname} onNavigate={onNavigate} />;
}

/** 不依赖当前路径的菜单，也用作 Suspense 的占位 */
export function DocsNavList({
  pathname,
  onNavigate,
}: NavProps & { pathname: string | null }) {
  return (
    <nav aria-label="文档菜单" className="flex flex-col gap-5 text-sm">
      <NavLink
        href="/docs"
        active={pathname === "/docs"}
        onNavigate={onNavigate}
        className="font-medium"
      >
        概览
      </NavLink>

      {docSections.map((section) => (
        <Collapsible.Root
          key={section.title}
          defaultOpen
          className="flex flex-col gap-1"
        >
          <Collapsible.Trigger className="group flex w-full items-center justify-between rounded-md px-2 py-1 text-left font-semibold text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50">
            {section.title}
            <ChevronRight className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
          </Collapsible.Trigger>
          <Collapsible.Content className="ml-2 flex flex-col gap-0.5 border-l pl-2">
            {section.items.map((doc) => {
              const href = `/docs/${doc.slug}`;
              return (
                <NavLink
                  key={doc.slug}
                  href={href}
                  active={pathname === href}
                  onNavigate={onNavigate}
                >
                  {doc.title}
                </NavLink>
              );
            })}
          </Collapsible.Content>
        </Collapsible.Root>
      ))}
    </nav>
  );
}

function NavLink({
  href,
  active,
  onNavigate,
  className,
  children,
}: {
  href: string;
  active: boolean;
  onNavigate?: () => void;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
        active && "bg-muted font-medium text-foreground",
        className
      )}
    >
      {children}
    </Link>
  );
}
