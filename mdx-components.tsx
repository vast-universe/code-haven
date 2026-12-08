import { type ComponentProps, type ReactNode, isValidElement } from "react";
import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { cn } from "cn";

import { Callout } from "@/components/docs/callout";
import { CodeBlock } from "@/components/docs/code-block";
import { Question } from "@/components/docs/question";
import { slugify } from "@/lib/slugify";

// App Router 使用 @next/mdx 时必须有这个文件。
// 这里把 MDX 里的原生标签换成带 Tailwind 样式的版本，对所有 MDX 生效，
// 所以不装 @tailwindcss/typography 也有排版。

/** 取出标题里的纯文本（标题里可能有 `代码`、**加粗** 等子元素） */
function getText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(getText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return getText(node.props.children);
  }
  return "";
}

/** h2/h3 自动加 id（给右侧目录和锚点用），悬停时显示 # 链接 */
function createHeading(Tag: "h2" | "h3", baseClassName: string) {
  function Heading({ id, className, children, ...props }: ComponentProps<"h2">) {
    const text = getText(children);
    const anchor = id ?? slugify(text);
    return (
      <Tag
        id={anchor}
        data-toc-text={text}
        className={cn("group scroll-m-20", baseClassName, className)}
        {...props}
      >
        {children}
        <a
          href={`#${anchor}`}
          aria-label={`链接到「${text}」`}
          className="ml-2 font-normal text-muted-foreground no-underline opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
        >
          #
        </a>
      </Tag>
    );
  }
  Heading.displayName = Tag.toUpperCase();
  return Heading;
}

const H2 = createHeading(
  "h2",
  "mt-12 border-b pb-2 font-heading text-2xl font-semibold tracking-tight first:mt-0"
);

const H3 = createHeading(
  "h3",
  "mt-8 font-heading text-xl font-semibold tracking-tight"
);

function H1({ className, ...props }: ComponentProps<"h1">) {
  return (
    <h1
      className={cn(
        "scroll-m-20 font-heading text-3xl font-semibold tracking-tight",
        className
      )}
      {...props}
    />
  );
}

function H4({ className, ...props }: ComponentProps<"h4">) {
  return (
    <h4
      className={cn(
        "mt-6 scroll-m-20 font-heading text-lg font-semibold tracking-tight",
        className
      )}
      {...props}
    />
  );
}

function P({ className, ...props }: ComponentProps<"p">) {
  return (
    <p className={cn("leading-7 not-first:mt-6", className)} {...props} />
  );
}

function A({ href = "", className, ...props }: ComponentProps<"a">) {
  const classes = cn(
    "font-medium text-primary underline underline-offset-4",
    className
  );
  // 站内链接走 next/link，站外链接新标签页打开
  if (href.startsWith("/")) {
    return <Link href={href} className={classes} {...props} />;
  }
  if (href.startsWith("#")) {
    return <a href={href} className={classes} {...props} />;
  }
  return (
    <a
      href={href}
      className={classes}
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  );
}

function Ul({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      className={cn(
        "my-6 ml-6 list-disc [&>li]:mt-2 [&.contains-task-list]:ml-1 [&.contains-task-list]:list-none [&_input]:mr-2 [&_input]:align-middle",
        className
      )}
      {...props}
    />
  );
}

function Ol({ className, ...props }: ComponentProps<"ol">) {
  return (
    <ol
      className={cn("my-6 ml-6 list-decimal [&>li]:mt-2", className)}
      {...props}
    />
  );
}

function Li({ className, ...props }: ComponentProps<"li">) {
  return <li className={cn("leading-7", className)} {...props} />;
}

function Blockquote({ className, ...props }: ComponentProps<"blockquote">) {
  return (
    <blockquote
      className={cn(
        "mt-6 border-l-2 pl-6 text-muted-foreground italic",
        className
      )}
      {...props}
    />
  );
}

function Hr({ className, ...props }: ComponentProps<"hr">) {
  return <hr className={cn("my-8 border-border", className)} {...props} />;
}

// 行内代码；代码块里的 <code> 由 Pre 的样式覆盖
function Code({ className, ...props }: ComponentProps<"code">) {
  return (
    <code
      className={cn(
        "rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em]",
        className
      )}
      {...props}
    />
  );
}

type PreProps = ComponentProps<"pre"> & {
  "data-language"?: string;
  "data-filename"?: string;
};

// 代码块：语言和文件名由 lib/mdx/rehype-code-meta.mjs 挂到 <pre> 上，
// 写法 ```tsx filename="app/page.tsx"。高亮、复制按钮在 CodeBlock 里。
function Pre({ children, ...props }: PreProps) {
  const child = Array.isArray(children) ? children[0] : children;
  const codeProps = isValidElement<{ className?: string; children?: ReactNode }>(child)
    ? child.props
    : { children };
  const language =
    props["data-language"] ??
    /language-([\w-]+)/.exec(codeProps.className ?? "")?.[1] ??
    "text";
  const code = getText(codeProps.children).replace(/\n$/, "");
  return (
    <CodeBlock code={code} language={language} filename={props["data-filename"]} />
  );
}

// 表格（remark-gfm）
function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="my-6 w-full overflow-x-auto rounded-lg border">
      <table className={cn("w-full border-collapse text-sm", className)} {...props} />
    </div>
  );
}

function Thead({ className, ...props }: ComponentProps<"thead">) {
  return <thead className={cn("bg-muted/50", className)} {...props} />;
}

function Tr({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("border-b last:border-b-0", className)} {...props} />;
}

function Th({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      className={cn(
        "px-4 py-2.5 text-left font-medium [&[align=center]]:text-center [&[align=right]]:text-right",
        className
      )}
      {...props}
    />
  );
}

function Td({ className, ...props }: ComponentProps<"td">) {
  return (
    <td
      className={cn(
        "px-4 py-2.5 align-top [&[align=center]]:text-center [&[align=right]]:text-right",
        className
      )}
      {...props}
    />
  );
}

function Strong({ className, ...props }: ComponentProps<"strong">) {
  return <strong className={cn("font-semibold", className)} {...props} />;
}

const components: MDXComponents = {
  h1: H1,
  h2: H2,
  h3: H3,
  h4: H4,
  p: P,
  a: A,
  ul: Ul,
  ol: Ol,
  li: Li,
  blockquote: Blockquote,
  hr: Hr,
  code: Code,
  pre: Pre,
  strong: Strong,
  table: Table,
  thead: Thead,
  tr: Tr,
  th: Th,
  td: Td,
  // 全局可用的自定义组件：MDX 里直接写 <Callout>，无需 import
  Callout,
  Question,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
