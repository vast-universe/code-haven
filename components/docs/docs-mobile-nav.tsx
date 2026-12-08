"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";

import { SidebarSkeleton, TechNav } from "@/components/docs/docs-sidebar";
import { TechBadge } from "@/components/docs/tech-badge";
import { Button } from "@/components/ui/button";
import { getTech, getTechsByCategory, techSlugFromPath } from "@/lib/docs";

/** 小屏幕下的菜单：从左边滑出的抽屉 */
export function DocsMobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="打开菜单"
        >
          <Menu />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col gap-6 overflow-y-auto border-r bg-background p-5 shadow-lg data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-heading text-sm font-semibold">
              code-haven
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="关闭菜单">
                <X />
              </Button>
            </Dialog.Close>
          </div>
          <div className="flex flex-col gap-0.5 border-b pb-4 text-sm">
            <Link
              href="/"
              onClick={close}
              className="rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              首页
            </Link>
            <Link
              href="/docs"
              onClick={close}
              className="rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              全部文档
            </Link>
          </div>
          <Suspense fallback={<SidebarSkeleton />}>
            <MobileNavContent onNavigate={close} />
          </Suspense>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** 在某个技术里时显示这个技术的菜单；在文档首页时列出所有技术 */
function MobileNavContent({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const tech = getTech(techSlugFromPath(pathname) ?? "");
  if (tech) {
    return <TechNav tech={tech} pathname={pathname} onNavigate={onNavigate} />;
  }

  return (
    <nav aria-label="所有技术" className="flex flex-col gap-5 text-sm">
      {getTechsByCategory().map(({ category, techs }) => (
        <div key={category.id} className="flex flex-col gap-1">
          <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
            {category.title}
          </p>
          {techs.map((item) => (
            <Link
              key={item.slug}
              href={`/docs/${item.slug}`}
              onClick={onNavigate}
              className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <TechBadge tech={item} size="xs" />
              {item.title}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
