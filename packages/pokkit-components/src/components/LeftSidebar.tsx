import { Button } from "@repo/pokkit-shadcn";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@repo/pokkit-shadcn";
import { Link } from "react-router-dom";
import { CustomIcon } from "./CustomIcon";
import { Scroll } from "./LayoutTemplate";
import { closeSidebarIfSmallScreen } from "./SidebarToggle";

const SidebarButtonWrapper = (p: {
  children: React.ReactNode;
  href?: string;
  disabled?: boolean;
}) => {
  return p.href ? (
    <Link
      to={p.disabled ? "#" : p.href}
      className={p.disabled ? "pointer-events-none" : ""}
      onClick={() => closeSidebarIfSmallScreen()}
    >
      {p.children}
    </Link>
  ) : (
    p.children
  );
};

const PossibleTooltipWrapper = (p: {
  children: React.ReactNode;
  tooltipContent?: React.ReactNode;
}) => {
  return p.tooltipContent ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{p.children}</TooltipTrigger>
        <TooltipContent>{p.tooltipContent}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ) : (
    <>{p.children}</>
  );
};

export const SidebarButton = (p: {
  href?: string;
  iconName?: React.ComponentProps<typeof CustomIcon>["iconName"];
  children: React.ReactNode;
  isHighlighted: boolean;
  onClick?: () => void;
  badgeCount?: number;
  disabled?: boolean;
  tooltipContent?: React.ReactNode;
}) => {
  return (
    <SidebarButtonWrapper href={p.href} disabled={p.disabled}>
      <PossibleTooltipWrapper tooltipContent={p.tooltipContent}>
        <Button
          variant={p.isHighlighted ? "secondary" : "ghost"}
          className={`w-full justify-between ${p.disabled ? "pointer-events-none" : ""}`}
          onClick={() => {
            p.onClick?.();
            closeSidebarIfSmallScreen();
          }}
          disabled={p.disabled}
        >
          <span className="flex w-full items-center gap-2 text-left">
            {p.iconName && (
              <CustomIcon
                iconName={p.iconName}
                size="sm"
                className={p.disabled ? "text-muted-foreground" : ""}
              />
            )}

            <span className="flex-1 min-w-0 truncate">{p.children}</span>
          </span>

          {p.badgeCount !== undefined && p.badgeCount > 0 && (
            <span className="rounded-full bg-destructive px-2 py-0.5 text-xs text-destructive-foreground">
              {p.badgeCount}
            </span>
          )}
        </Button>
      </PossibleTooltipWrapper>
    </SidebarButtonWrapper>
  );
};

export const LeftSidebar = (p: {
  top?: React.ReactNode;
  middle?: React.ReactNode;
  bottom?: React.ReactNode;
}) => {
  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-col">
      {p.top ? <div className="shrink-0 border-b p-2">{p.top}</div> : null}
      <Scroll className="flex flex-col gap-1 p-2">{p.middle}</Scroll>
      {p.bottom ? <div className="shrink-0 border-t p-2">{p.bottom}</div> : null}
    </div>
  );
};
