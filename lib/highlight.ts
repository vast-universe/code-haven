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

// 构建时生成同时包含浅色和深色主题的 HTML，主题切换由 globals.css 处理。
export async function highlight(code: string, lang: string): Promise<string> {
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
