"use client";

import { type MouseEvent, useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "cn";

type Heading = { id: string; text: string; level: 2 | 3 };

// 标题滚到距视口顶部这么近时，算作“当前章节”（顶栏 3.5rem + 余量）
const ACTIVE_OFFSET = 120;

/**
 * 右侧“本页目录”：读取当前文章里的 h2/h3，并随滚动高亮当前章节。
 * 只在 articleId 对应的 <article> 里查找：开启 cacheComponents 后，
 * 上一页不会卸载而是被隐藏，全局查找会把上一篇的标题也读进来。
 */
export function Toc({ articleId }: { articleId: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const article = document.getElementById(articleId);
    if (!article) return;

    let elements: HTMLElement[] = [];
    let frame = 0;

    const updateActive = () => {
      if (elements.length === 0) return;
      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= ACTIVE_OFFSET) current = el.id;
        else break;
      }
      // 滚到页面底部时，最后几个标题可能到不了顶部，直接高亮最后一个
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
      if (atBottom) current = elements[elements.length - 1].id;
      setActiveId(current);
    };

    const collect = () => {
      elements = Array.from(
        article.querySelectorAll<HTMLElement>("h2[id], h3[id]")
      );
      setHeadings(
        elements.map((el) => ({
          id: el.id,
          text: el.dataset.tocText ?? el.textContent ?? "",
          level: el.tagName === "H3" ? 3 : 2,
        }))
      );
      updateActive();
    };

    const schedule = (fn: () => void) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fn);
    };
    const onScroll = () => schedule(updateActive);

    schedule(collect);
    // 开发时改了 MDX 会热更新正文，这里跟着重新收集标题
    const observer = new MutationObserver(() => schedule(collect));
    observer.observe(article, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [articleId]);

  if (headings.length === 0) return null;

  function scrollToHeading(event: MouseEvent, id: string) {
    const article = document.getElementById(articleId);
    const target = article?.querySelector<HTMLElement>(
      `[id="${CSS.escape(id)}"]`
    );
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.history.replaceState(null, "", `#${id}`);
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="font-medium text-foreground">本页目录</p>
      <ul className="flex flex-col border-l">
        {headings.map((heading, index) => (
          <li key={`${heading.id}-${index}`}>
            <a
              href={`#${heading.id}`}
              onClick={(event) => scrollToHeading(event, heading.id)}
              aria-current={activeId === heading.id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l border-transparent py-1 text-muted-foreground transition-colors hover:text-foreground",
                heading.level === 3 ? "pl-6" : "pl-3",
                activeId === heading.id &&
                  "border-foreground font-medium text-foreground"
              )}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="flex w-fit items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowUp className="size-3.5" />
        回到顶部
      </button>
    </div>
  );
}
