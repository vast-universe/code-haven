// 把代码块的语言和文件名挂到 <pre> 上，供 mdx-components.tsx 里的 Pre 使用。
// 写法：```tsx filename="app/page.tsx"（也支持 title="..."）
// 在 next.config.ts 里以绝对路径字符串注册（Turbopack 下插件只能写成字符串）。
export default function rehypeCodeMeta() {
  return (tree) => {
    walk(tree);
  };
}

function walk(node) {
  if (node.type === "element" && node.tagName === "pre") {
    const code = node.children?.find(
      (child) => child.type === "element" && child.tagName === "code"
    );
    if (code) {
      const meta = String(code.data?.meta ?? "");
      const classes = [].concat(code.properties?.className ?? []).map(String);
      const language = classes
        .find((name) => name.startsWith("language-"))
        ?.slice("language-".length);
      const filename = /(?:filename|title)="([^"]+)"/.exec(meta)?.[1];
      node.properties = { ...node.properties };
      if (language) node.properties.dataLanguage = language;
      if (filename) node.properties.dataFilename = filename;
    }
  }
  if (Array.isArray(node.children)) node.children.forEach(walk);
}
