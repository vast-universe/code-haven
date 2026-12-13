#!/usr/bin/env node
// 构建搜索索引和文章元数据。dev / build 前自动执行，编辑正文时可用 docs:watch。
import { existsSync, mkdirSync, readFileSync, readdirSync, watch, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createProcessor } from "@mdx-js/mdx";
import { toString } from "mdast-util-to-string";
import remarkGfm from "remark-gfm";
import { docDates } from "./doc-dates.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "content/docs");
const processor = createProcessor({ remarkPlugins: [remarkGfm] });

function importTs(rel) {
  return import(`${pathToFileURL(path.join(root, rel)).href}?t=${Date.now()}`);
}

function writeIfChanged(file, content) {
  mkdirSync(path.dirname(file), { recursive: true });
  if (!existsSync(file) || readFileSync(file, "utf8") !== content) writeFileSync(file, content);
}

function textOf(node) {
  return toString(node).replace(/\s+/g, " ").trim();
}

function collectLinks(node, doc, links) {
  if (node.type === "link" && (node.url.startsWith("/docs/") || node.url.startsWith("#"))) {
    const href = node.url.startsWith("#") ? doc.href + node.url : node.url;
    links.push({ from: doc.key, to: decodeURIComponent(href) });
  }
  node.children?.forEach((n) => collectLinks(n, doc, links));
}

async function build() {
  const { allDocs, publishedTechs, getDoc } = await importTs("lib/docs.ts");
  const { slugify } = await importTs("lib/slugify.ts");
  const dates = docDates(root);
  const entries = [];
  const meta = {};
  const links = [];
  const targets = new Set(publishedTechs.map((t) => `/docs/${t.slug}`));

  for (const doc of allDocs) {
    const { key, href, tech, title, section } = doc;
    const source = readFileSync(path.join(contentDir, `${key}.mdx`), "utf8");
    const tree = processor.parse(source);
    collectLinks(tree, doc, links);
    const lastUpdated = dates.lastUpdated(key, source);
    meta[key] = { lastUpdated };

    function entry(level, heading, anchor, text) {
      const url = anchor ? `${href}#${anchor}` : href;
      if (!heading || targets.has(url)) throw new Error(`重复或缺失标题、地址或锚点：${url}`);
      targets.add(url);
      const item = {
        id: url,
        href,
        tech: tech.slug,
        techTitle: tech.title,
        docTitle: title,
        section: section.title,
        heading,
        anchor,
        level,
        text,
      };
      entries.push(item);
      return item;
    }

    let part = entry(1, title, "", doc.description);
    for (const node of tree.children) {
      if (node.type === "heading" && [2, 3].includes(node.depth)) {
        const heading = textOf(node);
        part = entry(node.depth, heading, slugify(heading), "");
      } else if (
        node.type === "mdxJsxFlowElement" &&
        node.name === "Question" &&
        doc.kind === "interview"
      ) {
        const attrs = Object.fromEntries(node.attributes.map((a) => [a.name, a.value ?? true]));
        const { id, title: question, related } = attrs;
        if (
          !/^q-[a-z0-9-]+$/.test(id) ||
          !question ||
          !getDoc(related) ||
          getDoc(related).kind === "interview"
        ) {
          throw new Error(`${key} 的题目缺少有效 id、title 或 related：${question}`);
        }
        entry(4, question, id, textOf(node));
      } else if (!["mdxjsEsm", "mdxFlowExpression"].includes(node.type)) {
        const text = textOf(node);
        if (text) part.text = [part.text, text].filter(Boolean).join(" ");
      }
    }
  }
  for (const file of readdirSync(contentDir, { recursive: true })) {
    if (file.endsWith(".mdx") && !getDoc(file.split(path.sep).join("/").slice(0, -4))) {
      throw new Error(`文章尚未登记：${file}`);
    }
  }
  for (const { from, to } of links) {
    if (!targets.has(to)) throw new Error(`${from} 存在失效链接：${to}`);
  }
  if (process.argv.includes("--dates")) {
    if (!dates.hasHistory) throw new Error("更新日期记录需要完整 Git 历史");
    writeIfChanged(dates.file, JSON.stringify(dates.snapshot, null, 2) + "\n");
  }
  const missing = allDocs.filter((doc) => !meta[doc.key].lastUpdated);
  if (missing.length)
    console.warn(
      `[docs] ${missing.length} 篇文章的时间未知，已隐藏。可在完整仓库运行 pnpm docs:dates。`
    );
  writeIfChanged(path.join(root, "public/search-index.json"), JSON.stringify(entries));
  writeIfChanged(
    path.join(root, "lib/generated/docs-meta.json"),
    JSON.stringify(meta, null, 2) + "\n"
  );
  console.log(
    `[docs] ${allDocs.length} 篇文档，${entries.length} 条索引`
  );
}

try {
  await build();
} catch (error) {
  console.error("[docs] 生成搜索索引失败：", error);
  process.exitCode = 1;
}

if (process.argv.includes("--watch")) {
  let timer;
  const rebuild = () => {
    clearTimeout(timer);
    timer = setTimeout(() => build().catch((error) => console.error("[docs]", error)), 150);
  };
  watch(contentDir, { recursive: true }, (_event, filename) => {
    if (String(filename ?? "").endsWith(".mdx")) rebuild();
  });
  // 监听 lib 目录而不是 lib/docs.ts 本身：编辑器保存时可能替换文件，单文件监听会失效
  watch(path.join(root, "lib"), (_event, filename) => {
    if (filename === "docs.ts" || filename === "slugify.ts") rebuild();
  });
  console.log("[docs] 正在监听 content/docs 和 lib/docs.ts 的变化…");
}
