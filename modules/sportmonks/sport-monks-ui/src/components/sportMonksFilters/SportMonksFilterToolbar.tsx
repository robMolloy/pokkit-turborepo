import { cn } from "@repo/pokkit-shadcn";
import type { ReactNode } from "react";

export const SportMonksFilterToolbar = (p: {
  children: ReactNode;
  end?: ReactNode;
  className?: string;
}) => {
  return (
    <div
      className={cn(
        "sticky top-0 z-10 -mx-1 flex flex-wrap items-end justify-between gap-3 border-b bg-background/95 px-1 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80",
        p.className,
      )}
    >
      <div className="flex min-w-0 flex-wrap items-end gap-3">{p.children}</div>
      {p.end ? <div className="flex shrink-0 flex-wrap items-center gap-2">{p.end}</div> : null}
    </div>
  );
};