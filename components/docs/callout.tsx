import type { ReactNode } from "react";
import { Info } from "lucide-react";

export function Callout({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className="my-6 flex gap-3 rounded-lg border bg-muted/50 p-4 text-sm">
      <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="flex min-w-0 flex-col gap-1">
        {title ? <p className="font-medium text-foreground">{title}</p> : null}
        <div className="leading-6 text-muted-foreground [&_p]:mt-0">
          {children}
        </div>
      </div>
    </div>
  );
}
