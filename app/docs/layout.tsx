// 文档站外壳：只负责宽度。顶栏在根布局（components/site-header.tsx），
// 左侧菜单在 [tech]/layout.tsx，只在技术首页和文档页出现。
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="mx-auto flex w-full max-w-[90rem] flex-1 flex-col px-4 md:px-6">
      {children}
    </div>
  );
}
