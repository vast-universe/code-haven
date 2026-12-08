import { Suspense } from "react";

import { DocsSidebar, SidebarSkeleton } from "@/components/docs/docs-sidebar";

// 技术首页和文档页共用：左侧菜单 + 内容区。
// 不在这里读 params（会让导航不再即时），菜单在客户端根据当前地址确定技术。
export default function TechLayout({ children }: LayoutProps<"/docs/[tech]">) {
  return (
    <div className="flex flex-1 gap-8 lg:gap-12">
      <aside className="hidden w-60 shrink-0 md:block">
        <div className="sticky top-14 h-[calc(100svh-3.5rem)] overflow-y-auto py-8 pr-2">
          <Suspense fallback={<SidebarSkeleton />}>
            <DocsSidebar />
          </Suspense>
        </div>
      </aside>
      <main className="min-w-0 flex-1 py-8 md:py-10">{children}</main>
    </div>
  );
}
