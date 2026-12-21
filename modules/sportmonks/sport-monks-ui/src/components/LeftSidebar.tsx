import { PocketBase } from "@/config/pocketbaseConfig";
import { SignedInRouteProtector, SignedOutRouteProtector, signOut } from "@repo/pokkit-auth";
import {
  LeftSidebar as LeftSidebarTemplate,
  ShadcnLeftSidebar,
  ShadcnSidebarButton,
  SidebarButton,
} from "@repo/pokkit-components";
import { useLocation, useNavigate } from "react-router-dom";

type SidebarNavButtonProps = React.ComponentProps<typeof SidebarButton>;

const buildSidebarSections = (p: {
  pb: PocketBase;
  location: ReturnType<typeof useLocation>;
  navigate: ReturnType<typeof useNavigate>;
  NavButton: (props: SidebarNavButtonProps) => React.ReactNode;
}) => {
  const { NavButton, location, navigate, pb } = p;

  return {
    top: (
      <>
        <NavButton href="/" isHighlighted={location.pathname === "/"} iconName="Home">
          Home
        </NavButton>
      </>
    ),
    middle: (
      <>
        <NavButton
          href="/page1"
          isHighlighted={location.pathname === "/page1"}
          iconName="Home"
        >
          Page 1
        </NavButton>
        <NavButton
          href="/page2"
          isHighlighted={location.pathname === "/page2"}
          iconName="Home"
        >
          Page 2
        </NavButton>
        <NavButton
          href="/page3"
          isHighlighted={location.pathname === "/page3"}
          iconName="Home"
        >
          Page 3 hhhhhhhhhhhhhhhhhhhhhhhhhhh
        </NavButton>
        <NavButton
          href="/view-env"
          isHighlighted={location.pathname === "/view-env"}
          iconName="Home"
        >
          View Env
        </NavButton>
        <NavButton
          href="/view-stores"
          isHighlighted={location.pathname === "/view-stores"}
          iconName="Home"
        >
          View Stores
        </NavButton>
        <NavButton
          href="/manage-user-global-permissions"
          isHighlighted={location.pathname === "/manage-user-global-permissions"}
          iconName="Home"
        >
          Manage User Global Permissions
        </NavButton>
        <NavButton
          href="/leagues"
          isHighlighted={location.pathname === "/leagues"}
          iconName="Home"
        >
          Leagues
        </NavButton>
        <NavButton
          href="/seasons"
          isHighlighted={location.pathname === "/seasons"}
          iconName="Home"
        >
          Seasons
        </NavButton>
        <NavButton
          href="/fixtures"
          isHighlighted={location.pathname === "/fixtures"}
          iconName="Home"
        >
          Fixtures
        </NavButton>
        <NavButton
          href="/todays-fixtures"
          isHighlighted={location.pathname === "/todays-fixtures"}
          iconName="Home"
        >
          Today's fixtures
        </NavButton>
        <NavButton
          href="/teams"
          isHighlighted={location.pathname === "/teams"}
          iconName="Home"
        >
          Teams
        </NavButton>
      </>
    ),
    bottom: (
      <>
        <SignedInRouteProtector>
          <NavButton
            iconName="LogOut"
            onClick={() => signOut({ pb })}
            isHighlighted={false}
          >
            Sign Out
          </NavButton>
        </SignedInRouteProtector>

        <SignedOutRouteProtector>
          <NavButton
            iconName="UserPlus"
            onClick={() => navigate("/auth/sign-up")}
            isHighlighted={location.pathname.startsWith("/auth/sign-up")}
          >
            Sign Up
          </NavButton>
          <NavButton
            iconName="LogIn"
            onClick={() => navigate("/auth/sign-in")}
            isHighlighted={location.pathname.startsWith("/auth/sign-in")}
          >
            Sign In
          </NavButton>
        </SignedOutRouteProtector>
      </>
    ),
  };
};

/** Original layout sidebar (sticky aside + zustand). */
export const LeftSidebar = (p: { pb: PocketBase }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const sections = buildSidebarSections({
    pb: p.pb,
    location,
    navigate,
    NavButton: SidebarButton,
  });

  return <LeftSidebarTemplate {...sections} />;
};

/** Shadcn sidebar shell with the same nav content as {@link LeftSidebar}. */
export const ShadcnAppSidebar = (p: { pb: PocketBase }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const sections = buildSidebarSections({
    pb: p.pb,
    location,
    navigate,
    NavButton: ShadcnSidebarButton,
  });

  return <ShadcnLeftSidebar {...sections} />;
};