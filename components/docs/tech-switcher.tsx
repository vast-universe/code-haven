"use client";

import { Fragment } from "react";
import Link from "next/link";
import { Check, ChevronsUpDown } from "lucide-react";

import { TechBadge } from "@/components/docs/tech-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type Tech, getCategory, getTechsByCategory } from "@/lib/docs";

const groups = getTechsByCategory();

/** 左侧菜单顶部的技术切换（类似 Next.js 文档的 App Router / Pages Router 切换） */
export function TechSwitcher({
  current,
  onNavigate,
}: {
  current: Tech;
  onNavigate?: () => void;
}) {
  const category = getCategory(current.category);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="切换技术"
          className="flex w-full items-center gap-2.5 rounded-lg border bg-background px-2.5 py-2 text-left text-sm shadow-xs transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-muted"
        >
          <TechBadge tech={current} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate font-medium">{current.title}</span>
            {category ? (
              <span className="truncate text-xs text-muted-foreground">
                {category.title}
              </span>
            ) : null}
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="max-h-[min(70vh,var(--radix-dropdown-menu-content-available-height))] w-(--radix-dropdown-menu-trigger-width) min-w-56 overflow-y-auto"
      >
        {groups.map(({ category: group, techs }, index) => (
          <Fragment key={group.id}>
            {index > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuGroup>
              <DropdownMenuLabel className="text-xs text-muted-foreground">
                {group.title}
              </DropdownMenuLabel>
              {techs.map((tech) => (
                <DropdownMenuItem key={tech.slug} asChild onSelect={onNavigate}>
                  <Link href={`/docs/${tech.slug}`}>
                    <TechBadge tech={tech} size="xs" />
                    <span className="flex-1 truncate">{tech.title}</span>
                    {tech.slug === current.slug ? <Check className="size-4" /> : null}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
