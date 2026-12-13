/** 和 scripts/build-search-index.mjs 输出的结构一致 */
export type SearchEntry = {
  id: string;
  /** 文档地址，比如 /docs/react/hooks */
  href: string;
  tech: string;
  techTitle: string;
  docTitle: string;
  section: string;
  heading: string;
  anchor: string;
  /** 1 表示整篇（开头部分），2/3 表示二级、三级标题下的小节，4 表示单道面试题 */
  level: 1 | 2 | 3 | 4;
  text: string;
};

export type ResultItem = {
  key: string;
  href: string;
  title: string;
  /** 「React › Hooks」，最近访问里显示 */
  subtitle?: string;
  snippet?: string;
  kind: "page" | "heading" | "question" | "recent" | "tech";
  tech?: string;
};

export type ResultGroup = { label: string; tech?: string; items: ResultItem[] };

const MAX_GROUPS = 8;
const MAX_PER_GROUP = 5;

const aliases = new Map([
  ["js", "javascript"],
  ["ts", "typescript"],
  ["nodejs", "node.js"],
  ["node", "node.js"],
  ["dp", "动态规划"],
  ["eventloop", "事件循环"],
  ["webapi", "浏览器"],
]);

export function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}

export function tokenize(query: string) {
  return query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => {
      const value = normalize(term);
      return aliases.get(value) ?? value;
    });
}

/** 截取第一个关键词前后的一段正文作为摘要 */
function makeSnippet(text: string, tokens: string[], radius = 36) {
  const lower = text.toLowerCase();
  let pos = -1;
  for (const token of tokens) {
    const index = lower.indexOf(token);
    if (index !== -1 && (pos === -1 || index < pos)) pos = index;
  }
  if (pos === -1) {
    return text.length > radius * 2 ? `${text.slice(0, radius * 2)}…` : text;
  }
  const start = Math.max(0, pos - radius);
  const end = Math.min(text.length, pos + radius * 2);
  return `${start > 0 ? "…" : ""}${text.slice(start, end)}${end < text.length ? "…" : ""}`;
}

/** 先比较完整标题，再按关键词匹配字段。同一文档只展示真正命中的小节。 */
export function searchIndex(index: SearchEntry[], tokens: string[], scope = ""): ResultGroup[] {
  const query = tokens.join("");
  if (!query) return [];
  const groups = new Map<string, { entry: SearchEntry; score: number }[]>();
  for (const entry of index) {
    if (scope && entry.tech !== scope) continue;
    const page = entry.level === 1;
    const title = normalize(entry.docTitle);
    const heading = page ? "" : normalize(entry.heading);
    const tech = normalize(entry.techTitle);
    const section = normalize(entry.section);
    const text = normalize(entry.text);
    const subjectQuery = tokens.length > 1 && tokens[0] === tech ? tokens.slice(1).join("") : query;
    let score = 0;
    let local = page;
    let matched = true;
    for (const token of tokens) {
      const inHeading = heading.includes(token);
      const inText = text.includes(token);
      if (inHeading || inText) local = true;
      const weight = inHeading
        ? 12
        : title.includes(token)
          ? 9
          : tech === token
            ? 7
            : section.includes(token)
              ? 4
              : tech.includes(token)
                ? 3
                : inText
                  ? 1
                  : 0;
      if (!weight) {
        matched = false;
        break;
      }
      score += weight;
    }
    if (!matched || !local) continue;
    score /= tokens.length;
    if (page && title === query) score += 100;
    else if (page && title === subjectQuery) score += 90;
    else if (heading === query) score += entry.level === 4 ? 85 : 60;
    else if (entry.level === 4 && heading.includes(query)) score += 30;
    else if (page && title.includes(subjectQuery)) score += 14;
    if (page) score += 1;
    if (!groups.has(entry.href)) groups.set(entry.href, []);
    groups.get(entry.href)!.push({ entry, score });
  }

  return Array.from(groups.values())
    .map((items) => items.sort((a, b) => b.score - a.score))
    .sort((a, b) => b[0].score - a[0].score)
    .slice(0, MAX_GROUPS)
    .map((items) => {
      const first = items[0].entry;
      return {
        label: `${first.techTitle} › ${first.docTitle}`,
        tech: first.tech,
        items: items.slice(0, MAX_PER_GROUP).map(
          ({ entry }): ResultItem => ({
            key: entry.id,
            href: entry.anchor ? `${entry.href}#${entry.anchor}` : entry.href,
            title: entry.heading,
            snippet: makeSnippet(entry.text, tokens),
            kind: entry.level === 1 ? "page" : entry.level === 4 ? "question" : "heading",
            tech: entry.tech,
          })
        ),
      };
    });
}
