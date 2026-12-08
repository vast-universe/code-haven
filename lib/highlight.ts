import { type BundledLanguage, type Highlighter, createHighlighter } from "shiki";

const THEMES = { light: "github-light", dark: "github-dark" } as const;
const PRELOAD_LANGS: BundledLanguage[] = [
  "tsx",
  "ts",
  "jsx",
  "js",
  "json",
  "bash",
  "css",
  "html",
  "mdx",
  "md",
  "yaml",
  "diff",
];

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter() {
  highlighterPromise ??= createHighlighter({
    themes: [THEMES.light, THEMES.dark],
    langs: PRELOAD_LANGS,
  });
  return highlighterPromise;
}

/**
 * 服务端把代码转成带高亮的 HTML（同时带浅色和深色两套颜色，见 globals.css）。
 * 用 "use cache" 缓存结果，同一段代码只高亮一次，也能参与预渲染。
 */
export async function highlight(code: string, lang: string): Promise<string> {
  "use cache";
  const highlighter = await getHighlighter();
  let language = lang || "text";
  if (language !== "text" && !highlighter.getLoadedLanguages().includes(language)) {
    try {
      await highlighter.loadLanguage(language as BundledLanguage);
    } catch {
      language = "text";
    }
  }
  return highlighter.codeToHtml(code, {
    lang: language,
    themes: THEMES,
    defaultColor: false,
  });
}
