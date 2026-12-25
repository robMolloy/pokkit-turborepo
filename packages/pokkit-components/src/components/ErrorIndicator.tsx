import { cn } from "@repo/pokkit-shadcn";

const statusClassNameLookup = {
  error: "bg-destructive",
  warning: "bg-warning",
  pending: "bg-warning",
  success: "bg-success",
} as const;

export type ErrorIndicatorStatus = keyof typeof statusClassNameLookup;

export const ErrorIndicator = (p: { status: ErrorIndicatorStatus; className?: string }) => {
  return (
    <span
      role="status"
      aria-hidden
      className={cn("size-2.5 shrink-0 rounded-full", statusClassNameLookup[p.status], p.className)}
    />
  );
};