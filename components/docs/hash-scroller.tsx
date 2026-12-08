"use client";

import { useEffect } from "react";

/**
 * 正文在 Suspense 里流式渲染，从搜索结果跳到 /docs/xxx#章节 时，
 * 跳转那一刻目标标题可能还不存在。正文出来后在这里补一次滚动。
 * 只在当前文章里找：开启 cacheComponents 后，上一页被隐藏但没有卸载。
 */
export function HashScroller({ articleId }: { articleId: string }) {
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    let id = hash;
    try {
      id = decodeURIComponent(hash);
    } catch {
      // 保持原样
    }
    const article = document.getElementById(articleId);
    const target = article?.querySelector<HTMLElement>(
      `[id="${CSS.escape(id)}"]`
    );
    if (!target) return;
    const frame = requestAnimationFrame(() =>
      target.scrollIntoView({ block: "start" })
    );
    return () => cancelAnimationFrame(frame);
  }, [articleId]);

  return null;
}
