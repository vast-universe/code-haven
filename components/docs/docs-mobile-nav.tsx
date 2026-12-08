"use client";

import { Suspense, useState } from "react";
import { Menu, X } from "lucide-react";
import { Dialog } from "radix-ui";

import { DocsNav, DocsNavList } from "@/components/docs/docs-nav";
import { Button } from "@/components/ui/button";

/** 小屏幕下的左侧菜单：从左边滑出的抽屉 */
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
          aria-label="打开文档菜单"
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
              文档
            </Dialog.Title>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon-sm" aria-label="关闭菜单">
                <X />
              </Button>
            </Dialog.Close>
          </div>
          <Suspense
            fallback={<DocsNavList pathname={null} onNavigate={close} />}
          >
            <DocsNav onNavigate={close} />
          </Suspense>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
