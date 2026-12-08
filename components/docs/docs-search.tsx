"use client";

import {
  Fragment,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useRouter } from "next/navigation";
import { Clock, CornerDownLeft, FileText, Hash, Search, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { cn } from "cn";

import { TechBadge } from "@/components/docs/tech-badge";
import { Button } from "@/components/ui/button";
import { getTech, getTechsByCategory } from "@/lib/docs";

/** 和 scripts/build-search-index.mjs 输出的结构一致 */
type SearchEntry = {
  id: string;
  /** 文档地址，比如 /docs/react/hooks */
  href: string;
  tech: string;
  techTitle: string;
  docTitle: string;
  section: string;
  heading: string;
  anchor: string;
  /** 1 表示整篇（开头部分），2/3 表示二级、三级标题下的小节 */
  level: 1 | 2 | 3;
  text: string;
};

type ResultItem = {
  key: string;
  href: string;
  title: string;
  /** 「React › Hooks」，最近访问里显示 */
  subtitle?: string;
  snippet?: string;
  kind: "page" | "heading" | "recent" | "tech";
  tech?: string;
};

type ResultGroup = { label: string; tech?: string; items: ResultItem[] };

const RECENT_KEY = "code-haven:docs-recent-v2";
const MAX_RECENT = 5;
const MAX_GROUPS = 8;
const MAX_PER_GROUP = 6;

/** 还没输入时：按方向列出所有技术 */
const browseGroups: ResultGroup[] = getTechsByCategory().map(
  ({ category, techs }) => ({
    label: category.title,
    items: techs.map(
      (tech): ResultItem => ({
        key: `tech:${tech.slug}`,
        href: `/docs/${tech.slug}`,
        title: tech.title,
        snippet: tech.description,
        kind: "tech",
        tech: tech.slug,
      })
    ),
  })
);

// ---------- 索引：第一次打开搜索时才加载，之后复用 ----------

let indexPromise: Promise<SearchEntry[]> | null = null;

function loadIndex() {
  indexPromise ??= fetch("/search-index.json", { cache: "no-cache" })
    .then((res) => {
      if (!res.ok) throw new Error(String(res.status));
      return res.json() as Promise<SearchEntry[]>;
    })
    .catch((error) => {
      indexPromise = null; // 失败了下次打开再试
      throw error;
    });
  return indexPromise;
}

// ---------- 匹配和排序 ----------

function tokenize(query: string) {
  return query.trim().toLowerCase().split(/\s+/).filter(Boolean);
}

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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

/**
 * 多个关键词用空格分开，全部命中才算匹配。
 * 权重：文档标题 > 小节标题 > 技术名 > 分组名 > 正文。按文档分组，组按最高分排序。
 * 中文没有空格分词，直接用包含匹配，文档量不大时最准。
 */
function searchIndex(index: SearchEntry[], tokens: string[]): ResultGroup[] {
  const scored: { entry: SearchEntry; score: number; order: number }[] = [];

  index.forEach((entry, order) => {
    const docTitle = entry.docTitle.toLowerCase();
    const heading = entry.heading.toLowerCase();
    const techTitle = entry.techTitle.toLowerCase();
    const section = entry.section.toLowerCase();
    const text = entry.text.toLowerCase();
    let score = 0;
    let matchedBody = false;

    for (const token of tokens) {
      const inDoc = docTitle.includes(token);
      const inHeading = entry.level > 1 && heading.includes(token);
      const inTech = techTitle.includes(token);
      const inSection = section.includes(token);
      const inText = text.includes(token);
      if (!inDoc && !inHeading && !inTech && !inSection && !inText) return;
      if (inHeading || inText) matchedBody = true;
      score +=
        (inDoc ? 8 : 0) +
        (inHeading ? 5 : 0) +
        (inTech ? 3 : 0) +
        (inSection ? 2 : 0) +
        (inText ? 1 : 0);
    }

    // 只命中标题、技术名或分组名时，只保留整篇那一条，避免每个小节都重复出现
    if (!matchedBody && entry.level !== 1) return;
    if (entry.level === 1) score += 1;
    scored.push({ entry, score, order });
  });

  const groups = new Map<string, { best: number; items: typeof scored }>();
  for (const item of scored) {
    const group = groups.get(item.entry.href) ?? { best: 0, items: [] };
    group.best = Math.max(group.best, item.score);
    group.items.push(item);
    groups.set(item.entry.href, group);
  }

  return [...groups.values()]
    .sort((a, b) => b.best - a.best || a.items[0].order - b.items[0].order)
    .slice(0, MAX_GROUPS)
    .map(({ items }) => {
      const first = items[0].entry;
      return {
        label: `${first.techTitle} › ${first.docTitle}`,
        tech: first.tech,
        items: items
          .sort((a, b) => b.score - a.score || a.order - b.order)
          .slice(0, MAX_PER_GROUP)
          .map(
            ({ entry }): ResultItem => ({
              key: entry.id,
              href: entry.anchor ? `${entry.href}#${entry.anchor}` : entry.href,
              title: entry.level === 1 ? entry.docTitle : entry.heading,
              subtitle: `${entry.techTitle} › ${entry.docTitle}`,
              snippet: makeSnippet(entry.text, tokens),
              kind: entry.level === 1 ? "page" : "heading",
              tech: entry.tech,
            })
          ),
      };
    });
}

// ---------- 最近访问（localStorage） ----------

function readRecent(): ResultItem[] {
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const items: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(items)) return [];
    return items
      .filter(
        (item): item is ResultItem =>
          typeof item?.href === "string" && typeof item?.title === "string"
      )
      .slice(0, MAX_RECENT);
  } catch {
    return [];
  }
}

function writeRecent(items: ResultItem[]) {
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(items));
  } catch {
    // localStorage 不可用时忽略
  }
}

function saveRecent(item: ResultItem) {
  const entry: ResultItem = {
    key: `recent:${item.href}`,
    href: item.href,
    title: item.title,
    subtitle: item.subtitle,
    kind: "recent",
    tech: item.tech,
  };
  writeRecent(
    [entry, ...readRecent().filter((r) => r.href !== item.href)].slice(0, MAX_RECENT)
  );
}

// ---------- 快捷键显示：Mac 显示 ⌘K，其他系统显示 Ctrl K ----------

const noopSubscribe = () => () => {};

function useIsMac() {
  return useSyncExternalStore(
    noopSubscribe,
    () => /Mac|iPhone|iPad/i.test(navigator.userAgent),
    () => true
  );
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
  );
}

// ---------- 组件 ----------

type IndexStatus = "idle" | "loading" | "ready" | "error";

export function DocsSearch() {
  const router = useRouter();
  const isMac = useIsMac();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<ResultItem[]>([]);
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [status, setStatus] = useState<IndexStatus>("idle");

  function ensureIndex() {
    if (index || status === "loading") return;
    setStatus("loading");
    loadIndex()
      .then((data) => {
        setIndex(data);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }

  function onOpenChange(next: boolean) {
    setOpen(next);
    if (next) {
      setRecent(readRecent());
      ensureIndex();
    } else {
      setQuery("");
      setActive(0);
    }
  }

  // 快捷键监听只注册一次，通过 ref 拿到最新的 open 和 onOpenChange
  const openRef = useRef(open);
  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    openRef.current = open;
    onOpenChangeRef.current = onOpenChange;
  });

  // ⌘K / Ctrl+K 切换，/ 打开（正在输入时不拦截）
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isShortcut =
        (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      const isSlash = event.key === "/" && !isTypingTarget(event.target);
      if (!isShortcut && !isSlash) return;
      if (isSlash && openRef.current) return;
      event.preventDefault();
      onOpenChangeRef.current(isShortcut ? !openRef.current : true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const tokens = useMemo(() => tokenize(query), [query]);

  const groups = useMemo<ResultGroup[]>(() => {
    if (tokens.length === 0) {
      return recent.length > 0
        ? [{ label: "最近访问", items: recent }, ...browseGroups]
        : browseGroups;
    }
    return index ? searchIndex(index, tokens) : [];
  }, [tokens, index, recent]);

  // 给每一项编上全局序号，键盘上下选择用
  const indexedGroups = useMemo(() => {
    let next = 0;
    return groups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({ item, index: next++ })),
    }));
  }, [groups]);
  const flat = useMemo(() => groups.flatMap((group) => group.items), [groups]);
  const activeIndex = flat.length === 0 ? -1 : Math.min(active, flat.length - 1);
  const optionId = (i: number) => `${listId}-option-${i}`;

  // 键盘选中的项保持在可见区域
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    document
      .getElementById(`${listId}-option-${activeIndex}`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex, listId]);

  function go(item: ResultItem) {
    if (item.kind !== "tech") saveRecent(item);
    onOpenChange(false);
    router.push(item.href);
  }

  function removeRecent(item: ResultItem) {
    const next = readRecent().filter((r) => r.href !== item.href);
    writeRecent(next);
    setRecent(next);
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive(Math.min(activeIndex + 1, flat.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(Math.max(activeIndex - 1, 0));
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      go(flat[activeIndex]);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>
        <Button
          variant="outline"
          aria-label="搜索文档"
          onPointerEnter={ensureIndex}
          onFocus={ensureIndex}
          className="w-8 px-0 text-muted-foreground sm:w-60 sm:justify-between sm:px-2.5"
        >
          <span className="flex items-center gap-2">
            <Search />
            <span className="hidden font-normal sm:inline">搜索文档…</span>
          </span>
          <kbd className="hidden rounded border bg-muted px-1.5 font-mono text-[0.7rem] sm:inline">
            {isMac ? "⌘K" : "Ctrl K"}
          </kbd>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-[12vh] left-1/2 z-50 flex max-h-[76vh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-2xl data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <Dialog.Title className="sr-only">搜索文档</Dialog.Title>

          <div className="flex items-center gap-2 border-b px-4">
            <Search className="size-4 shrink-0 text-muted-foreground" />
            <input
              role="combobox"
              aria-expanded
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeIndex >= 0 ? optionId(activeIndex) : undefined}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setActive(0);
              }}
              onKeyDown={onInputKeyDown}
              placeholder="搜索技术、文档标题、章节和正文…"
              className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActive(0);
                }}
                aria-label="清空"
                className="rounded p-1 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            ) : null}
            <kbd className="hidden rounded border bg-muted px-1.5 font-mono text-[0.7rem] text-muted-foreground sm:inline">
              Esc
            </kbd>
          </div>

          <div id={listId} role="listbox" aria-label="搜索结果" className="flex-1 overflow-y-auto p-2">
            {tokens.length > 0 && status === "loading" ? (
              <p className="py-10 text-center text-sm text-muted-foreground">正在加载搜索索引…</p>
            ) : tokens.length > 0 && status === "error" ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                搜索索引加载失败，请先运行 <code className="font-mono">npm run docs:index</code>
              </p>
            ) : flat.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                没有找到和「{query.trim()}」相关的内容
              </p>
            ) : (
              indexedGroups.map((group) => {
                const groupTech = group.tech ? getTech(group.tech) : undefined;
                return (
                  <div key={group.label} role="group" aria-label={group.label} className="mb-2 last:mb-0">
                    <p className="flex items-center gap-1.5 px-3 pt-2 pb-1.5 text-xs font-medium text-muted-foreground">
                      {groupTech ? <TechBadge tech={groupTech} size="xs" /> : null}
                      {group.label}
                    </p>
                    {group.items.map(({ item, index: i }) => {
                      const selected = i === activeIndex;
                      const itemTech = item.tech ? getTech(item.tech) : undefined;
                      const Icon =
                        item.kind === "recent" ? Clock : item.kind === "heading" ? Hash : FileText;
                      return (
                        <div
                          key={item.key}
                          id={optionId(i)}
                          role="option"
                          aria-selected={selected}
                          onMouseMove={() => setActive(i)}
                          onClick={() => go(item)}
                          className={cn(
                            "group/item flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5 text-sm",
                            selected && "bg-muted"
                          )}
                        >
                          {item.kind === "tech" && itemTech ? (
                            <TechBadge tech={itemTech} size="sm" />
                          ) : (
                            <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                          )}
                          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="truncate font-medium">
                              <Highlight text={item.title} tokens={tokens} />
                            </span>
                            {item.kind === "recent" ? (
                              <span className="truncate text-xs text-muted-foreground">
                                {item.subtitle}
                              </span>
                            ) : item.snippet ? (
                              <span className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                                <Highlight text={item.snippet} tokens={tokens} />
                              </span>
                            ) : null}
                          </span>
                          {item.kind === "recent" ? (
                            <button
                              type="button"
                              aria-label="从最近访问中移除"
                              onClick={(event) => {
                                event.stopPropagation();
                                removeRecent(item);
                              }}
                              className="rounded p-0.5 text-muted-foreground opacity-0 group-hover/item:opacity-100 hover:text-foreground"
                            >
                              <X className="size-3.5" />
                            </button>
                          ) : selected ? (
                            <CornerDownLeft className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>

          <div className="hidden items-center gap-4 border-t px-4 py-2 text-xs text-muted-foreground sm:flex">
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-muted px-1 font-mono">↑</kbd>
              <kbd className="rounded border bg-muted px-1 font-mono">↓</kbd>
              选择
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-muted px-1 font-mono">↵</kbd>
              打开
            </span>
            <span className="flex items-center gap-1">
              <kbd className="rounded border bg-muted px-1 font-mono">Esc</kbd>
              关闭
            </span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Highlight({ text, tokens }: { text: string; tokens: string[] }) {
  if (tokens.length === 0) return <>{text}</>;
  const pattern = new RegExp(`(${tokens.map(escapeRegExp).join("|")})`, "gi");
  return (
    <>
      {text.split(pattern).map((part, i) =>
        i % 2 === 1 ? (
          <mark
            key={i}
            className="rounded-sm bg-yellow-200/70 px-0.5 text-foreground dark:bg-yellow-500/30"
          >
            {part}
          </mark>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}
