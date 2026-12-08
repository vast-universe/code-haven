import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "cn";

import { ModeToggle } from "@/components/mode-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col bg-background">
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-4xl items-center justify-between px-6">
          <span className="font-heading text-sm font-semibold">code-haven</span>
          <div className="flex items-center gap-2">
            <Link
              href="/docs"
              className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
            >
              文档
            </Link>
            <ModeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-8 px-6 py-16">
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight">
            shadcn/ui 已就绪
          </h1>
          <p className="max-w-prose text-muted-foreground">
            这个页面使用 shadcn/ui 组件搭建，可作为项目的基础模板继续扩展。
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>按钮变体</CardTitle>
              <CardDescription>不同 variant 与 size 的组合。</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-2">
              <Button>主要</Button>
              <Button variant="secondary">次要</Button>
              <Button variant="outline">描边</Button>
              <Button variant="ghost">幽灵</Button>
              <Button variant="destructive">危险</Button>
              <Button variant="link">链接</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>表单控件</CardTitle>
              <CardDescription>Label 与 Input 的无障碍关联。</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Label htmlFor="project">项目名称</Label>
              <Input id="project" placeholder="code-haven" />
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href="https://ui.shadcn.com/docs/components"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "default" }))}
          >
            组件文档
            <ArrowUpRight />
          </a>
          <a
            href="https://ui.shadcn.com/docs/theming"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            主题配置
            <ArrowUpRight />
          </a>
        </div>

        <p className="text-sm text-muted-foreground">
          添加新组件：
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
            npx shadcn@latest add dialog
          </code>
        </p>
      </main>
    </div>
  );
}