import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";

import { allDocs, getDoc, getAdjacentDocs, getTechsByCategory, techForPath } from "../lib/docs.ts";
import { searchIndex, tokenize } from "../lib/search.ts";
import { docDates } from "./doc-dates.mjs";

const index = JSON.parse(readFileSync(new URL("../public/search-index.json", import.meta.url)));
const first = (q, scope) => searchIndex(index, tokenize(q), scope)[0]?.items[0]?.href;

test("导航只显示已发布的技术，旧地址和新目录指向同一文章", () => {
  const topics = getTechsByCategory().flatMap((g) => g.techs);
  assert.ok(topics.every((t) => t.sections.some((s) => s.items.length)));
  assert.equal(getDoc("javascript/dom").tech.slug, "browser");
  assert.equal(techForPath("/docs/javascript/dom"), techForPath("/docs/browser"));
  assert.equal(index.filter((e) => e.level === 1).length, allDocs.length);
  for (const doc of allDocs) {
    assert.ok(existsSync(new URL(`../content/docs/${doc.key}.mdx`, import.meta.url)));
    assert.equal(techForPath(doc.href), doc.tech);
    const { prev, next } = getAdjacentDocs(doc);
    for (const other of [prev, next].filter(Boolean)) {
      assert.equal(other.tech, doc.tech);
      assert.equal(other.kind, doc.kind);
    }
  }
});

test("逐篇搜索完整标题，优先返回文章本身", () => {
  for (const doc of allDocs) assert.equal(first(doc.title), doc.href, doc.title);
});

test("面试题搜索结果定位到原文中的对应题目", () => {
  const questions = index.filter((item) => item.level === 4);
  assert.ok(questions.length > 0);
  assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
  for (const q of questions) {
    assert.ok(q.id.startsWith(q.href + "#q-"));
    assert.equal(getDoc(q.href.slice("/docs/".length)).kind, "interview");
    assert.equal(first(q.heading), q.id, q.heading);
  }
});

test("中英文空格、缩写、范围和题目定位", () => {
  for (const q of ["HTTP 缓存", "http缓存", "http   缓存"]) {
    assert.equal(first(q), "/docs/network/http-cache");
  }
  assert.equal(first("ts 泛型"), "/docs/typescript/generics");
  assert.equal(first("事件循环"), "/docs/javascript/event-loop");
  assert.equal(
    first("setTimeout 设置的时间为什么不准"),
    "/docs/javascript/interview-async#q-timer-delay"
  );
  assert.equal(first("DOM 操作", "browser"), "/docs/javascript/dom");
  const scoped = searchIndex(index, tokenize("DOM 操作"), "react");
  assert.equal(scoped[0].items[0].href, "/docs/react/use-effect");
  assert.ok(scoped.every((group) => group.tech === "react"));
  assert.equal(first("TypeScript", "non-existent-topic"), undefined);
});

test("无历史构建仅使用内容匹配的日期，不回退到部署时间", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "docs-dates-"));
  try {
    mkdirSync(path.join(dir, "content"));
    const hash = createHash("sha256").update("a").digest("hex").slice(0, 16);
    const date = "2025-10-20T00:00:00Z";
    writeFileSync(
      path.join(dir, "content/last-updated.json"),
      JSON.stringify({ doc: [hash, date] })
    );
    const dates = docDates(dir);
    assert.equal(dates.lastUpdated("doc", "a"), date);
    assert.equal(dates.lastUpdated("doc", "b"), undefined);
    assert.equal(dates.lastUpdated("unknown", "a"), undefined);
  } finally {
    rmSync(dir, { recursive: true });
  }
});
