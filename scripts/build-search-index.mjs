#!/usr/bin/env node
// 生成文档搜索索引和文档元数据：
//   public/search-index.json       搜索面板按需加载（按 h2/h3 切成小节，每条能直接跳到章节）
//   lib/generated/docs-meta.json   每篇文档的最后更新时间（git 提交时间，没提交过就用文件修改时间）
//
//   node scripts/build-search-index.mjs           生成一次（npm run dev / build 前会自动运行）
//   node scripts/build-search-index.mjs --watch   监听 content/docs 和 lib/docs.ts，改了就重新生成
//
// 需要 Node 22.18+（直接 import .ts 文件）。
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, watch, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "content/docs");
const indexFile = path.join(root, "public/search-index.json");
const metaFile = path.join(root, "lib/generated/docs-meta.json");

async function importTs(rel) {
  // 带上时间戳，watch 模式下每次都重新读取
  return import(`${pathToFileURL(path.join(root, rel)).href}?t=${Date.now()}`);
}

/** 去掉行内 Markdown 标记，得到和页面上标题一致的纯文本 */
function stripInline(text) {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/(\*\*|__)(.+?)\1/g, "$2")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/~~(.+?)~~/g, "$1")
    .replace(/<\/?[A-Za-z][^>]*>/g, "")
    .trim();
}

/** 正文转成适合搜索的纯文本 */
function toPlainText(markdown) {
  return stripInline(
    markdown
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
      .replace(/<[A-Z][\w.]*\b[^>]*?\btitle="([^"]*)"[^>]*>/g, " $1 ")
      .replace(/<\/?[A-Za-z][^>]*>/g, " ")
      .replace(/^\s*>\s?/gm, "")
      .replace(/^[\s|:-]*-{3,}[\s|:-]*$/gm, " ")
      .replace(/\|/g, " ")
      .replace(/^\s*([-*+]|\d+\.)\s+(\[[ xX]\]\s+)?/gm, "")
  )
    .replace(/\s+/g, " ")
    .trim();
}

/** 按 h2/h3 把一篇 MDX 切成小节；跳过 import/export 和代码块里的 # 行 */
function splitSections(source) {
  const sections = [{ heading: "", level: 1, lines: [] }];
  let fence = null;
  let inEsm = false;

  for (const line of source.split(/\r?\n/)) {
    const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      if (!fence) fence = fenceMatch[1];
      else if (line.trim().startsWith(fence)) fence = null;
      continue; // 代码块的开头/结尾行（带语言和文件名）不进索引
    }
    if (fence) {
      sections.at(-1).lines.push(line);
      continue;
    }
    if (inEsm) {
      if (/from\s+["']|;\s*$|^\s*}\s*$/.test(line)) inEsm = false;
      continue;
    }
    if (/^(import|export)\s/.test(line)) {
      if (!/from\s+["']|;\s*$/.test(line) && /[{(]\s*$/.test(line)) inEsm = true;
      continue;
    }
    const heading = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      sections.push({ heading: stripInline(heading[2]), level: heading[1].length, lines: [] });
      continue;
    }
    if (/^#\s/.test(line)) continue; // 一级标题由页面统一显示
    sections.at(-1).lines.push(line);
  }
  return sections;
}

function lastUpdated(file) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return out;
  } catch {
    // 没有 git 或不是仓库
  }
  return statSync(file).mtime.toISOString();
}

function writeIfChanged(file, content) {
  mkdirSync(path.dirname(file), { recursive: true });
  if (existsSync(file) && readFileSync(file, "utf8") === content) return false;
  writeFileSync(file, content);
  return true;
}

async function build() {
  const { techs } = await importTs("lib/docs.ts");
  const { slugify } = await importTs("lib/slugify.ts");

  const entries = [];
  const meta = {};

  for (const tech of techs) {
    for (const section of tech.sections) {
      for (const doc of section.items) {
        const key = `${tech.slug}/${doc.slug}`;
        const file = path.join(contentDir, tech.slug, `${doc.slug}.mdx`);
        if (!existsSync(file)) {
          console.warn(`[docs] 找不到 content/docs/${key}.mdx，已跳过`);
          continue;
        }
        meta[key] = { lastUpdated: lastUpdated(file) };

        for (const part of splitSections(readFileSync(file, "utf8"))) {
          const isIntro = part.level === 1;
          const text = toPlainText(part.lines.join("\n"));
          const anchor = isIntro ? "" : slugify(part.heading);
          entries.push({
            id: `${key}#${anchor}`,
            href: `/docs/${key}`,
            tech: tech.slug,
            techTitle: tech.title,
            docTitle: doc.title,
            section: section.title,
            heading: isIntro ? doc.title : part.heading,
            anchor,
            level: part.level,
            text: isIntro ? [doc.description, text].filter(Boolean).join(" ") : text,
          });
        }
      }
    }
  }

  const changedIndex = writeIfChanged(indexFile, JSON.stringify(entries));
  const changedMeta = writeIfChanged(metaFile, `${JSON.stringify(meta, null, 2)}\n`);
  const docCount = Object.keys(meta).length;
  console.log(
    `[docs] ${techs.length} 个技术，${docCount} 篇文档，${entries.length} 条索引` +
      (changedIndex || changedMeta ? "，已更新" : "，无变化")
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
    if (filename === "docs.ts") rebuild();
  });
  console.log("[docs] 正在监听 content/docs 和 lib/docs.ts 的变化…");
}
