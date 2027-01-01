import { PocketBase } from "@/config/pocketbaseConfig";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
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
  useSidebar,
} from "@repo/pokkit-shadcn";
import {
  CalendarCheck,
  CalendarClock,
  CalendarRange,
  Home,
  ListOrdered,
  LogIn,
  LogOut,
  Trophy,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useAppNavigation } from "@/modules/appHelpers/appNavigation";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { forwardRef } from "react";

type TLinkProps = React.ComponentProps<typeof Link>;
type TKeepParamsLinkProps = Omit<TLinkProps, "to"> & { href: string };

const KeepParamsLink = forwardRef<HTMLAnchorElement, TKeepParamsLinkProps>(
  ({ href, ...rest }, ref) => {
    const location = useLocation();

    return <Link ref={ref} to={{ pathname: href, search: location.search }} {...rest} />;
  },
);
KeepParamsLink.displayName = "AppLink";

const SidebarNavLink = (p: {
  href: string;
  label: string;
  isActive: boolean;
  icon: LucideIcon;
  onClick: () => void;
}) => {
  const Icon = p.icon;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={p.isActive} tooltip={p.label}>
        <KeepParamsLink href={p.href} onClick={p.onClick}>
          <Icon />
          <span>{p.label}</span>
        </KeepParamsLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
};

const AppSidebar = (p: { pb: PocketBase }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const configStore = useConfigStore();
  const { pathnames } = useAppNavigation();
  const pathname = location.pathname;
  const { setOpenMobile } = useSidebar();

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
                onClick={() => setOpenMobile(false)}
              />
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarNavLink
                href={pathnames.leagues}
                label="Manage Leagues"
                isActive={pathname === pathnames.leagues}
                icon={Trophy}
                onClick={() => setOpenMobile(false)}
              />
              <SidebarNavLink
                href={pathnames.seasons}
                label="Manage Seasons"
                isActive={pathname === pathnames.seasons}
                icon={CalendarRange}
                onClick={() => setOpenMobile(false)}
              />
              <SidebarNavLink
                href={pathnames.fixtures}
                label="Manage Fixtures"
                isActive={pathname === pathnames.fixtures}
                icon={CalendarCheck}
                onClick={() => setOpenMobile(false)}
              />
              <SidebarNavLink
                href="/todays-fixtures"
                label="Today's fixtures"
                isActive={pathname === "/todays-fixtures"}
                icon={CalendarClock}
                onClick={() => setOpenMobile(false)}
              />
              <SidebarNavLink
                href="/teams"
                label="Teams"
                isActive={pathname === "/teams"}
                icon={Users}
                onClick={() => setOpenMobile(false)}
              />
              <SidebarNavLink
                href="/standings"
                label="Standings"
                isActive={pathname === "/standings"}
                icon={ListOrdered}
                onClick={() => setOpenMobile(false)}
              />
              {configStore.data.isDev && (
                <>
                  <SidebarNavLink
                    href="/view-stores"
                    label="view-stores"
                    isActive={pathname === "/view-stores"}
                    icon={Home}
                    onClick={() => setOpenMobile(false)}
                  />
                  <SidebarNavLink
                    href="/view-env"
                    label="view-env"
                    isActive={pathname === "/view-env"}
                    icon={Home}
                    onClick={() => setOpenMobile(false)}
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
                    onClick={() => {
                      setOpenMobile(false);
                      navigate("/auth/sign-up");
                    }}
                  >
                    <UserPlus />
                    <span>Sign Up</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive={pathname.startsWith("/auth/sign-in")}
                    tooltip="Sign In"
                    onClick={() => {
                      setOpenMobile(false);
                      navigate("/auth/sign-in");
                    }}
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
