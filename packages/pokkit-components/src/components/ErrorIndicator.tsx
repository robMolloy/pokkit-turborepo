import {
  cn,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@repo/pokkit-shadcn";

const statusClassNameLookup = {
  error: "bg-destructive",
  warning: "bg-warning",
  pending: "bg-warning",
  success: "bg-success",
} as const;

export type ErrorIndicatorStatus = keyof typeof statusClassNameLookup;

export const ErrorIndicator = (p: {
  status: ErrorIndicatorStatus;
  messages?: string[];
  className?: string;
}) => {
  const messages = p.messages ?? [];
  const hasMessages = messages.length > 0;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            role="status"
            className={cn(
              "inline-block size-2.5 shrink-0 cursor-default rounded-full",
              statusClassNameLookup[p.status],
              p.className,
            )}
          />
        </TooltipTrigger>
        <TooltipContent>
          {hasMessages ? (
            <div className="flex max-w-xs flex-col gap-1">
              {messages.map((message, index) => (
                <p key={index}>{message}</p>
              ))}
            </div>
          ) : (
            <p>There are no messages to display</p>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};