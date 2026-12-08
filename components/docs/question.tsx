import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

/**
 * 折叠问答：面试题这类“先想再看答案”的内容。MDX 里直接写（已全局注册，不用 import）：
 *   <Question title="问题" hot>答案</Question>
 */
export function Question({
  title,
  hot = false,
  children,
}: {
  title: string;
  /** 高频题，会显示一个“高频”标签 */
  hot?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="group/question my-3 rounded-lg border bg-card text-card-foreground open:bg-muted/20">
      <summary className="flex cursor-pointer list-none items-start gap-2 rounded-lg px-4 py-3 font-medium outline-none select-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
        <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform group-open/question:rotate-90" />
        <span className="min-w-0 flex-1 leading-6">{title}</span>
        {hot ? (
          <span className="shrink-0 rounded-full bg-orange-500/10 px-2 py-0.5 text-xs font-normal text-orange-600 dark:text-orange-400">
            高频
          </span>
        ) : null}
      </summary>
      <div className="border-t px-4 pt-2 pb-4">{children}</div>
    </details>
  );
}
