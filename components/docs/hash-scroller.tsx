"use client";

import { useEffect } from "react";

/**
 * 从搜索结果跳到 /docs/xxx#章节 时，目标标题可能还没挂载。
 * 正文就绪后，在当前文章内定位并滚动到目标标题。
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
