import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // Cloudflare Workers 直接托管构建生成的 out/ 目录。
  output: "export",
  // 让 .md / .mdx 文件也能作为页面、路由或被 import
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // 构建时由 Node 加载 Shiki，生成带高亮的 HTML。
  serverExternalPackages: ["shiki"],
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Turbopack 下 remark/rehype 插件只能写成字符串（包名或绝对路径）
const withMDX = createMDX({
  options: {
    // 表格、任务列表、删除线、自动链接
    remarkPlugins: ["remark-gfm"],
    // 把代码块的语言和 filename="..." 挂到 <pre> 上
    rehypePlugins: [path.resolve("lib/mdx/rehype-code-meta.mjs")],
  },
});

// withMDX 会把 MDX 规则合并进 turbopack.rules，不会覆盖上面的 *.css 规则
export default withMDX(nextConfig);
