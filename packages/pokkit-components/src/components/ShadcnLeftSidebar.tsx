import {
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@repo/pokkit-shadcn";
import { Link } from "react-router-dom";
import { CustomIcon } from "./CustomIcon";
import { isSmallScreen, useSidebarStore } from "./SidebarToggle";

const useCloseShadcnSidebarOnNavigate = () => {
  const { isMobile, setOpenMobile } = useSidebar();

  return () => {
    if (isSmallScreen()) {
      useSidebarStore.getState().setIsOpen(false);
    }
    if (isMobile) {
      setOpenMobile(false);
    }
  };
};

export const ShadcnSidebarButton = (p: {
  href?: string;
  iconName?: React.ComponentProps<typeof CustomIcon>["iconName"];
  children: React.ReactNode;
  isHighlighted: boolean;
  onClick?: () => void;
  badgeCount?: number;
  disabled?: boolean;
  tooltipContent?: React.ReactNode;
}) => {
  const closeSidebar = useCloseShadcnSidebarOnNavigate();

  const tooltip =
    p.tooltipContent !== undefined
      ? typeof p.tooltipContent === "string"
        ? p.tooltipContent
        : { children: p.tooltipContent }
      : undefined;

  const label = (
    <>
      {p.iconName ? (
        <CustomIcon
          iconName={p.iconName}
          size="sm"
          className={p.disabled ? "text-muted-foreground" : ""}
        />
      ) : null}
      <span className="truncate">{p.children}</span>
    </>
  );

  const menuButton = p.href ? (
    <SidebarMenuButton
      asChild
      isActive={p.isHighlighted}
      tooltip={tooltip}
      disabled={p.disabled}
      className={p.disabled ? "pointer-events-none" : undefined}
    >
      <Link
        to={p.disabled ? "#" : p.href}
        onClick={(event) => {
          if (p.disabled) {
            event.preventDefault();
            return;
          }
          closeSidebar();
        }}
      >
        {label}
      </Link>
    </SidebarMenuButton>
  ) : (
    <SidebarMenuButton
      isActive={p.isHighlighted}
      tooltip={tooltip}
      disabled={p.disabled}
      onClick={() => {
        p.onClick?.();
        closeSidebar();
      }}
    >
      {label}
    </SidebarMenuButton>
  );

  return (
    <SidebarMenuItem>
      {menuButton}
      {p.badgeCount !== undefined && p.badgeCount > 0 ? (
        <SidebarMenuBadge className="bg-destructive text-destructive-foreground">
          {p.badgeCount}
        </SidebarMenuBadge>
      ) : null}
    </SidebarMenuItem>
  );
};

export const ShadcnLeftSidebar = (p: {
  top?: React.ReactNode;
  middle?: React.ReactNode;
  bottom?: React.ReactNode;
}) => {
  return (
    <>
      {p.top ? (
        <SidebarHeader className="border-b p-2">
          <SidebarMenu className="gap-1">{p.top}</SidebarMenu>
        </SidebarHeader>
      ) : null}
      <SidebarContent className="gap-1 p-2">
        <SidebarMenu className="gap-1">{p.middle}</SidebarMenu>
      </SidebarContent>
      {p.bottom ? (
        <SidebarFooter className="border-t p-2">
          <SidebarMenu className="gap-1">{p.bottom}</SidebarMenu>
        </SidebarFooter>
      ) : null}
    </>
  );
};