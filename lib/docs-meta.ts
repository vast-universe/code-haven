import { type DocEntry, allDocs } from "@/lib/docs";
import docsMetaJson from "@/lib/generated/docs-meta.json";

// 由 scripts/build-search-index.mjs 生成（npm run dev / build 前自动运行）
const docsMeta = docsMetaJson as Record<string, { lastUpdated?: string }>;

/** 文档的最后更新时间（ISO 字符串），key 是「技术/文档」 */
export function getLastUpdated(key: string): string | undefined {
  return docsMeta[key]?.lastUpdated;
}

export type RecentDoc = { doc: DocEntry; lastUpdated: string };

/** 最近更新的文档，按时间倒序 */
export function getRecentDocs(limit = 5): RecentDoc[] {
  return allDocs
    .map((doc) => ({ doc, lastUpdated: getLastUpdated(doc.key) }))
    .filter((item): item is RecentDoc => Boolean(item.lastUpdated))
    .sort((a, b) => Date.parse(b.lastUpdated) - Date.parse(a.lastUpdated))
    .slice(0, limit);
}
