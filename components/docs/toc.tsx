"use client";

import { type MouseEvent, useEffect, useState } from "react";
import { ArrowUp, ChevronDown, List } from "lucide-react";
import { cn } from "cn";

type Heading = { id: string; text: string; level: 2 | 3 };

// 标题滚到距视口顶部这么近时，算作“当前章节”（顶栏 3.5rem + 余量）
const ACTIVE_OFFSET = 120;

/**
 * 右侧“本页目录”：读取当前文章里的 h2/h3，并随滚动高亮当前章节。
 */
export function Toc({ articleId, compact = false }: { articleId: string; compact?: boolean }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 80rem)");
    const article = document.getElementById(articleId);
    if (!article) return;

    let elements: HTMLElement[] = [];
    let frame = 0;
    let collectFrame = 0;

    const updateActive = () => {
      if (elements.length === 0 || compact === media.matches) return;
      let current = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= ACTIVE_OFFSET) current = el.id;
        else break;
      }
      // 滚到页面底部时，最后几个标题可能到不了顶部，直接高亮最后一个
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      if (atBottom) current = elements[elements.length - 1].id;
      setActiveId(current);
    };

    const collect = () => {
      elements = Array.from(article.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
      setHeadings(
        elements.map((el) => ({
          id: el.id,
          text: el.dataset.tocText ?? el.textContent ?? "",
          level: el.tagName === "H3" ? 3 : 2,
        }))
      );
      updateActive();
    };

    // 页面跳转时浏览器也会触发滚动，不能取消首次标题收集。
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(updateActive);
    };
    const queueCollection = () => {
      cancelAnimationFrame(collectFrame);
      collectFrame = requestAnimationFrame(collect);
    };
    queueCollection();
    const observer = new MutationObserver(queueCollection);
    observer.observe(article, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(collectFrame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [articleId, compact]);

  if (headings.length === 0) return null;

  function scrollToHeading(event: MouseEvent, id: string) {
    const article = document.getElementById(articleId);
    const target = article?.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`);
    if (!target) return;
    event.preventDefault();
    const menu = (event.currentTarget as HTMLElement).closest("details");
    if (menu) menu.open = false;
    target.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
      block: "start",
    });
    window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
    article?.querySelector("[data-anchored]")?.removeAttribute("data-anchored");
  }

  const links = (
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
              activeId === heading.id && "border-foreground font-medium text-foreground"
            )}
          >
            {heading.text}
          </a>
        </li>
      ))}
    </ul>
  );

  if (compact)
    return (
      <details className="group rounded-lg border text-sm">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-3 [&::-webkit-details-marker]:hidden">
          <List className="size-4" />
          本页目录
          <span className="text-xs text-muted-foreground">{headings.length}</span>
          <ChevronDown className="ml-auto size-4 group-open:rotate-180" />
        </summary>
        <div className="max-h-72 overflow-y-auto px-4 pb-3 [&_a]:py-2">{links}</div>
      </details>
    );
  return (
    <div className="flex flex-col gap-3 text-sm">
      <p className="font-medium text-foreground">本页目录</p>
      {links}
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
