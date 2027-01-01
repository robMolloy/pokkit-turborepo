import { PocketBase } from "@/config/pocketbaseConfig";
import { SignedInRouteProtector, SignedOutRouteProtector, signOut } from "@repo/pokkit-auth";
import { LeftSidebar as LeftSidebarTemplate, SidebarButton } from "@repo/pokkit-components";
import { useAppNavigation } from "@/modules/appHelpers/appNavigation";
import { useLocation, useNavigate } from "react-router-dom";

export const LeftSidebar = (p: { pb: PocketBase }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { pathnames } = useAppNavigation();

  return (
    <LeftSidebarTemplate
      top={
        <>
          <SidebarButton href="/" isHighlighted={location.pathname === "/"} iconName="Home">
            Home
          </SidebarButton>
        </>
      }
      middle={
        <>
          <SidebarButton
            href="/page1"
            isHighlighted={location.pathname === "/page1"}
            iconName="Home"
          >
            Page 1
          </SidebarButton>
          <SidebarButton
            href="/page2"
            isHighlighted={location.pathname === "/page2"}
            iconName="Home"
          >
            Page 2
          </SidebarButton>
          <SidebarButton
            href="/page3"
            isHighlighted={location.pathname === "/page3"}
            iconName="Home"
          >
            Page 3 hhhhhhhhhhhhhhhhhhhhhhhhhhh
          </SidebarButton>
          <SidebarButton
            href="/view-env"
            isHighlighted={location.pathname === "/view-env"}
            iconName="Home"
          >
            View Env
          </SidebarButton>
          <SidebarButton
            href="/view-stores"
            isHighlighted={location.pathname === "/view-stores"}
            iconName="Home"
          >
            View Stores
          </SidebarButton>
          <SidebarButton
            href="/manage-user-global-permissions"
            isHighlighted={location.pathname === "/manage-user-global-permissions"}
            iconName="Home"
          >
            Manage User Global Permissions
          </SidebarButton>
          <SidebarButton
            href={pathnames.leagues}
            isHighlighted={location.pathname === pathnames.leagues}
            iconName="Home"
          >
            Manage Leagues
          </SidebarButton>
          <SidebarButton
            href={pathnames.seasons}
            isHighlighted={location.pathname === pathnames.seasons}
            iconName="Home"
          >
            Manage Seasons
          </SidebarButton>
          <SidebarButton
            href={pathnames.fixtures}
            isHighlighted={location.pathname === pathnames.fixtures}
            iconName="Home"
          >
            Manage Fixtures
          </SidebarButton>
          <SidebarButton
            href="/todays-fixtures"
            isHighlighted={location.pathname === "/todays-fixtures"}
            iconName="Home"
          >
            Today's fixtures
          </SidebarButton>
          <SidebarButton
            href="/teams"
            isHighlighted={location.pathname === "/teams"}
            iconName="Home"
          >
            Teams
          </SidebarButton>
          <SidebarButton
            href="/standings"
            isHighlighted={location.pathname === "/standings"}
            iconName="Home"
          >
            Standings
          </SidebarButton>
        </>
      }
      bottom={
        <>
          <SignedInRouteProtector>
            <SidebarButton
              iconName="LogOut"
              onClick={() => signOut({ pb: p.pb })}
              isHighlighted={false}
            >
              Sign Out
            </SidebarButton>
          </SignedInRouteProtector>

          <SignedOutRouteProtector>
            <SidebarButton
              iconName="UserPlus"
              onClick={() => navigate("/auth/sign-up")}
              isHighlighted={location.pathname.startsWith("/auth/sign-up")}
            >
              Sign Up
            </SidebarButton>
            <SidebarButton
              iconName="LogIn"
              onClick={() => navigate("/auth/sign-in")}
              isHighlighted={location.pathname.startsWith("/auth/sign-in")}
            >
              Sign In
            </SidebarButton>
          </SignedOutRouteProtector>
        </>
      }
    />
  );
};
