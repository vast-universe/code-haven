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
import { CircleHelp, Clock, CornerDownLeft, FileText, Hash, Search, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { cn } from "cn";

import { TechBadge } from "@/components/docs/tech-badge";
import { Button } from "@/components/ui/button";
import { getDoc, getTech, getTechsByCategory } from "@/lib/docs";

import {
  type SearchEntry,
  type ResultGroup,
  type ResultItem,
  searchIndex,
  tokenize,
} from "@/lib/search";

const RECENT_KEY = "code-haven:docs-recent-v2";
const MAX_RECENT = 5;

/** 还没输入时：按方向列出所有技术 */
const browseGroups: ResultGroup[] = getTechsByCategory().map(({ category, techs }) => ({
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
}));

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

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
      .filter((item) => item.href.startsWith("/docs/") && getDoc(item.href.split("#")[0].slice(6)))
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
  writeRecent([entry, ...readRecent().filter((r) => r.href !== item.href)].slice(0, MAX_RECENT));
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
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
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
  const [scope, setScope] = useState("");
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
      setScope("");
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
      const isShortcut = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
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
    const results = index ? searchIndex(index, tokens, scope) : [];
    const tech = browseGroups
      .flatMap((g) => g.items)
      .find(
        (item) => item.title.toLowerCase() === tokens.join("") && (!scope || scope === item.tech)
      );
    return tech ? [{ label: "技术", items: [tech] }, ...results] : results;
  }, [tokens, index, recent, scope]);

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
    const [path, hash] = item.href.split("#");
    if (path === window.location.pathname && hash) {
      if (window.location.hash === new URL(item.href, window.location.origin).hash) {
        window.dispatchEvent(new Event("docs:anchor"));
      } else {
        window.location.hash = hash;
      }
    } else {
      router.push(item.href);
    }
  }

  function removeRecent(item: ResultItem) {
    const next = readRecent().filter((r) => r.href !== item.href);
    writeRecent(next);
    setRecent(next);
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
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
          className="w-8 px-0 text-muted-foreground lg:w-52 lg:justify-between lg:px-2.5"
        >
          <span className="flex items-center gap-2">
            <Search />
            <span className="hidden font-normal lg:inline">搜索文档…</span>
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
              aria-label="搜索文档"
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
              placeholder="搜索文章、章节和面试题…"
              className="h-12 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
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
            <kbd className="hidden rounded border bg-muted px-1.5 font-mono text-[0.7rem] text-muted-foreground lg:inline">
              Esc
            </kbd>
          </div>

          {tokens.length > 0 && (
            <div className="flex items-center justify-between gap-2 border-b px-4 py-2 text-xs text-muted-foreground">
              <label htmlFor={listId + "-scope"}>搜索范围</label>
              <select
                id={listId + "-scope"}
                className="rounded-md border bg-background px-2 py-1 text-foreground"
                value={scope}
                onChange={(event) => {
                  setScope(event.target.value);
                  setActive(0);
                }}
              >
                <option value="">全部技术</option>
                {browseGroups
                  .flatMap((g) => g.items)
                  .map((item) => (
                    <option key={item.key} value={item.tech}>
                      {item.title}
                    </option>
                  ))}
              </select>
            </div>
          )}

          <div
            id={listId}
            role="listbox"
            aria-label="搜索结果"
            className="flex-1 overflow-y-auto p-2"
          >
            {tokens.length > 0 && status === "loading" ? (
              <p className="py-10 text-center text-sm text-muted-foreground">正在加载搜索索引…</p>
            ) : tokens.length > 0 && status === "error" ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                搜索索引加载失败。
                <button type="button" className="underline" onClick={ensureIndex}>
                  重试
                </button>
              </p>
            ) : flat.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                没有找到和「{query.trim()}」相关的内容
              </p>
            ) : (
              indexedGroups.map((group) => {
                const groupTech = group.tech ? getTech(group.tech) : undefined;
                return (
                  <div
                    key={group.label}
                    role="group"
                    aria-label={group.label}
                    className="mb-2 last:mb-0"
                  >
                    <p className="flex items-center gap-1.5 px-3 pt-2 pb-1.5 text-xs font-medium text-muted-foreground">
                      {groupTech ? <TechBadge tech={groupTech} size="xs" /> : null}
                      {group.label}
                    </p>
                    {group.items.map(({ item, index: i }) => {
                      const selected = i === activeIndex;
                      const itemTech = item.tech ? getTech(item.tech) : undefined;
                      const Icon =
                        item.kind === "recent"
                          ? Clock
                          : item.kind === "question"
                            ? CircleHelp
                            : item.kind === "heading"
                              ? Hash
                              : FileText;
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
                              className="rounded p-0.5 text-muted-foreground sm:opacity-0 sm:group-hover/item:opacity-100 focus-visible:opacity-100 hover:text-foreground"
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
