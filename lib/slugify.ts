/**
 * 标题文字转成锚点 id：保留中英文和数字，空格换成 -。
 * 页面（mdx-components.tsx）和搜索索引脚本（scripts/build-search-index.mjs）共用这一份，
 * 两边规则一致，搜索结果才能跳到正确的章节。同一篇里不要出现文字完全相同的标题。
 */
export function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");
}
