import { FileCode, Terminal } from "lucide-react";

import { CopyButton } from "@/components/docs/copy-button";
import { highlight } from "@/lib/highlight";

const SHELL_LANGS = new Set(["bash", "sh", "shell", "zsh", "console"]);

/** 文档代码块：可选的文件名标题栏 + 复制按钮 + 服务端语法高亮 */
export async function CodeBlock({
  code,
  language,
  filename,
}: {
  code: string;
  language: string;
  filename?: string;
}) {
  const html = await highlight(code, language);
  const Icon = SHELL_LANGS.has(language) ? Terminal : FileCode;

  return (
    <div className="code-block group/code relative my-6 overflow-hidden rounded-lg border bg-muted/30">
      {filename ? (
        <div className="flex items-center justify-between gap-2 border-b bg-muted/50 py-1 pr-1.5 pl-4">
          <span className="flex min-w-0 items-center gap-2 font-mono text-xs text-muted-foreground">
            <Icon className="size-3.5 shrink-0" />
            <span className="truncate">{filename}</span>
          </span>
          <CopyButton value={code} />
        </div>
      ) : (
        <CopyButton
          value={code}
          className="absolute top-2 right-2 z-10 bg-background/80 opacity-0 backdrop-blur group-hover/code:opacity-100"
        />
      )}
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  );
}
