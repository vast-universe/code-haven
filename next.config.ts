import path from "node:path";
import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  // 让 .md / .mdx 文件也能作为页面、路由或被 import
  pageExtensions: ["ts", "tsx", "md", "mdx"],
  // 代码高亮在服务端用 shiki 完成，不打包进服务端产物，直接由 Node 加载
  serverExternalPackages: ["shiki"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
