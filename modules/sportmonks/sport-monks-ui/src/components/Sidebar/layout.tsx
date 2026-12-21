import { PocketBase } from "@/config/pocketbaseConfig";
import { SignedInRouteProtector, SignedOutRouteProtector, signOut } from "@repo/pokkit-auth";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
} from "@repo/pokkit-shadcn";
import { Home, LogIn, LogOut, UserPlus, type LucideIcon } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

type NavLinkItem = {
  href: string;
  label: string;
  isActive: (pathname: string) => boolean;
};

const mainNavItems: NavLinkItem[] = [
  { href: "/page1", label: "Page 1", isActive: (p) => p === "/page1" },
  { href: "/page2", label: "Page 2", isActive: (p) => p === "/page2" },
  {
    href: "/page3",
    label: "Page 3 hhhhhhhhhhhhhhhhhhhhhhhhhhh",
    isActive: (p) => p === "/page3",
  },
  { href: "/view-env", label: "View Env", isActive: (p) => p === "/view-env" },
  { href: "/view-stores", label: "View Stores", isActive: (p) => p === "/view-stores" },
  {
    href: "/manage-user-global-permissions",
    label: "Manage User Global Permissions",
    isActive: (p) => p === "/manage-user-global-permissions",
  },
  { href: "/leagues", label: "Leagues", isActive: (p) => p === "/leagues" },
  { href: "/seasons", label: "Seasons", isActive: (p) => p === "/seasons" },
  { href: "/fixtures", label: "Fixtures", isActive: (p) => p === "/fixtures" },
  {
    href: "/todays-fixtures",
    label: "Today's fixtures",
    isActive: (p) => p === "/todays-fixtures",
  },
  { href: "/teams", label: "Teams", isActive: (p) => p === "/teams" },
];

const SidebarNavLink = (p: {
  href: string;
  label: string;
  isActive: boolean;
  icon: LucideIcon;
}) => {
  const Icon = p.icon;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={p.isActive} tooltip={p.label}>
        <Link to={p.href}>
          <Icon />
          <span>{p.label}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
};

const AppSidebar = (p: { pb: PocketBase }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const pathname = location.pathname;

  return (
    <Sidebar collapsible="icon">
      <SidebarRail />
      <SidebarHeader>
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarNavLink
                href="/"
                label="Home"
                isActive={pathname === "/"}
                icon={Home}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarNavLink
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  isActive={item.isActive(pathname)}
                  icon={Home}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarSeparator />
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu>
              <SignedInRouteProtector>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Sign Out"
                    onClick={() => signOut({ pb: p.pb })}
                  >
                    <LogOut />
                    <span>Sign Out</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SignedInRouteProtector>

              <SignedOutRouteProtector>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname.startsWith("/auth/sign-up")}
                    tooltip="Sign Up"
                    onClick={() => navigate("/auth/sign-up")}
                  >
                    <UserPlus />
                    <span>Sign Up</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname.startsWith("/auth/sign-in")}
                    tooltip="Sign In"
                    onClick={() => navigate("/auth/sign-in")}
                  >
                    <LogIn />
                    <span>Sign In</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SignedOutRouteProtector>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarFooter>
    </Sidebar>
  );
};

export const SidebarLayout = ({
  children,
  pb,
}: {
  children: React.ReactNode;
  pb: PocketBase;
}) => {
  return (
    <SidebarProvider>
      <AppSidebar pb={pb} />
      <SidebarInset>
        <SidebarTrigger className="absolute left-2 top-2 z-50 md:hidden" />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
};