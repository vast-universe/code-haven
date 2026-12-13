"use client";

import { useEffect } from "react";

export function HashScroller({ articleId }: { articleId?: string }) {
  useEffect(() => {
    const container = articleId ? document.getElementById(articleId) : document;
    if (!container) return;
    let frame = 0;

    function reveal() {
      cancelAnimationFrame(frame);
      container?.querySelector("[data-anchored]")?.removeAttribute("data-anchored");
      let id;
      try {
        id = decodeURIComponent(window.location.hash.slice(1));
      } catch {
        return;
      }
      if (!id) return;
      const target = document.getElementById(id);
      if (!target || !container?.contains(target)) return;
      const details = target.closest("details");
      if (details) {
        details.open = true;
        // 客户端路由通过 pushState 导航，浏览器不一定更新 :target。
        details.dataset.anchored = "true";
      }
      frame = requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    }
    function repeat(event: MouseEvent) {
      const link = event.target instanceof Element && event.target.closest("a");
      if (link && link.hash && link.href === location.href) reveal();
    }

    reveal();
    document.addEventListener("click", repeat);
    window.addEventListener("hashchange", reveal);
    window.addEventListener("docs:anchor", reveal);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("click", repeat);
      window.removeEventListener("hashchange", reveal);
      window.removeEventListener("docs:anchor", reveal);
    };
  }, [articleId]);
  return null;
}
