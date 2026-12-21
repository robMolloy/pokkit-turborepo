import { PocketBase } from "@/config/pocketbaseConfig";
import { useConfigStore } from "@/modules/config/configStore";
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
} from "@repo/pokkit-shadcn";
import {
  Braces,
  Database,
  File,
  Files,
  FileText,
  Home,
  LogIn,
  LogOut,
  ShieldCheck,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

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
  const configStore = useConfigStore();
  const pathname = location.pathname;

  return (
    <Sidebar collapsible="icon">
      <SidebarRail />
      <SidebarHeader>
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarNavLink href="/" label="Home" isActive={pathname === "/"} icon={Home} />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarNavLink
                href="/page1"
                label="Page 1"
                isActive={pathname === "/page1"}
                icon={File}
              />
              <SidebarNavLink
                href="/page2"
                label="Page 2"
                isActive={pathname === "/page2"}
                icon={FileText}
              />
              <SidebarNavLink
                href="/page3"
                label="Page 3"
                isActive={pathname === "/page3"}
                icon={Files}
              />
              <SidebarNavLink
                href="/manage-user-global-permissions"
                label="Manage User Global Permissions"
                isActive={pathname === "/manage-user-global-permissions"}
                icon={ShieldCheck}
              />
              {configStore.data.isDev && (
                <>
                  <SidebarNavLink
                    href="/view-stores"
                    label="view-stores"
                    isActive={pathname === "/view-stores"}
                    icon={Database}
                  />
                  <SidebarNavLink
                    href="/view-env"
                    label="view-env"
                    isActive={pathname === "/view-env"}
                    icon={Braces}
                  />
                </>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarSeparator className="mx-0" />
      <SidebarFooter>
        <SidebarGroup className="p-0">
          <SidebarGroupContent>
            <SidebarMenu>
              <SignedInRouteProtector>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Sign Out" onClick={() => signOut({ pb: p.pb })}>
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

export const SidebarLayout = ({ children, pb }: { children: React.ReactNode; pb: PocketBase }) => {
  return (
    <SidebarProvider>
      <AppSidebar pb={pb} />
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
};