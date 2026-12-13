"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Collapsible } from "radix-ui";
import { cn } from "cn";

import { LevelDot } from "@/components/docs/level-badge";
import { TechSwitcher } from "@/components/docs/tech-switcher";
import { type Tech, countDocs, getLevelGroups, docKey, levels, techForPath } from "@/lib/docs";

/** 左侧菜单：根据当前地址确定技术，只显示这个技术下的文档 */
export function DocsSidebar() {
  const pathname = usePathname();
  const tech = techForPath(pathname);
  if (!tech) return null;
  return <TechNav tech={tech} pathname={pathname} />;
}

export function TechNav({
  tech,
  pathname,
  onNavigate,
}: {
  tech: Tech;
  pathname: string | null;
  /** 点击链接后的回调，移动端抽屉用它来关闭 */
  onNavigate?: () => void;
}) {
  const overview = `/docs/${tech.slug}`;
  const activeSection = tech.sections.find((section) =>
    section.items.some((doc) => pathname === `/docs/${docKey(tech, section, doc)}`)
  );

  return (
    <div className="flex flex-col gap-6">
      <TechSwitcher current={tech} onNavigate={onNavigate} />
      <nav aria-label={`${tech.title} 文档`} className="flex flex-col gap-5 text-sm">
        <NavLink
          href={overview}
          active={pathname === overview}
          onNavigate={onNavigate}
          className="font-medium"
        >
          概览
        </NavLink>

        {countDocs(tech) === 0 ? (
          <NavLink href="/docs" onNavigate={onNavigate} active={false}>
            全部技术文档
          </NavLink>
        ) : (
          getLevelGroups(tech).map((group, groupIndex) => (
            <div key={group.level ?? `group-${groupIndex}`} className="flex flex-col gap-1">
              {group.level ? (
                <p className="flex items-center gap-2 px-2 pb-1 text-xs font-semibold tracking-wide text-muted-foreground">
                  <LevelDot level={group.level} />
                  {levels[group.level].title}
                </p>
              ) : null}
              {group.sections.map((section) => {
                const isActive = section === activeSection;
                // 有当前文档时只展开它所在的分组；在技术首页时展开第一段
                const defaultOpen = activeSection ? isActive : groupIndex === 0;
                return (
                  <Collapsible.Root
                    // 当前分组变化时重新挂载，让它自动展开
                    key={`${tech.slug}:${section.title}:${isActive ? "active" : "idle"}`}
                    defaultOpen={defaultOpen}
                    className="flex flex-col gap-1"
                  >
                    <Collapsible.Trigger className="group flex w-full items-center justify-between rounded-md px-2 py-1 text-left font-medium text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50">
                      <span className="flex items-center gap-2">
                        {section.title}
                        <span className="text-xs font-normal text-muted-foreground">
                          {section.items.length}
                        </span>
                      </span>
                      <ChevronRight className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-90" />
                    </Collapsible.Trigger>
                    <Collapsible.Content className="ml-2 flex flex-col gap-0.5 border-l pl-2">
                      {section.items.map((doc) => {
                        const href = `/docs/${docKey(tech, section, doc)}`;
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
                );
              })}
            </div>
          ))
        )}
      </nav>
    </div>
  );
}

/** 当前地址还没拿到时的占位 */
export function SidebarSkeleton() {
  return (
    <div className="flex animate-pulse flex-col gap-6" aria-hidden>
      <div className="h-12 rounded-lg bg-muted" />
      <div className="flex flex-col gap-3">
        <div className="h-4 w-12 rounded bg-muted" />
        <div className="h-4 w-20 rounded bg-muted" />
        <div className="ml-4 h-4 w-28 rounded bg-muted" />
        <div className="ml-4 h-4 w-24 rounded bg-muted" />
      </div>
    </div>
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
