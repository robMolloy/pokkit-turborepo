import { envConfig } from "@/config/envConfig";
import { PocketBase } from "@/config/pocketbaseConfig";
import { useReactiveAuthStore } from "@repo/pokkit-auth";
import {
  CustomIcon,
  Header as HeaderTemplate,
  SidebarToggle,
  ThemeToggle,
} from "@repo/pokkit-components";
import { Button } from "@repo/pokkit-shadcn";
import { useNavigate } from "react-router-dom";
import { ProfileDropdown } from "./ProfileDropdown";
import { useSportMonksFixturesBySeasonIdResponsesStore } from "@/modules/sportMonksFixturesBySeasonIdResponses/sportMonksFixturesBySeasonIdResponsesStore";
import { useSportMonksLeaguesResponsesStore } from "@/modules/sportMonksLeaguesResponses/sportMonksLeaguesResponsesStore";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import { useMemo } from "react";

const useSportMonksResponses = () => {
  const sportMonksFixturesBySeasonIdResponsesStore =
    useSportMonksFixturesBySeasonIdResponsesStore();
  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();

  const isLoading = useMemo(() => {
    return [
      ...(sportMonksFixturesBySeasonIdResponsesStore.data ?? []),
      ...(sportMonksLeaguesResponsesStore.data ?? []),
      ...(sportMonksSeasonsResponsesStore.data ?? []),
    ].some((response) => response.status === "pending");
  }, [
    sportMonksFixturesBySeasonIdResponsesStore.data,
    sportMonksLeaguesResponsesStore.data,
    sportMonksSeasonsResponsesStore.data,
  ]);

  return { isLoading };
};

export const Header = (p: { pb: PocketBase }) => {
  const authDataStore = useReactiveAuthStore();

  const navigate = useNavigate();

  const { isLoading } = useSportMonksResponses();

  return (
    <HeaderTemplate
      Left={
        <span className="flex items-center gap-2">
          <SidebarToggle />
          <div>{envConfig.VITE_APP_DISPLAY_NAME}</div>
        </span>
      }
      Right={
        <span className="flex gap-2 items-center">
          {isLoading && <CustomIcon iconName="Loader" size="md" className="animate-spin" />}
          <ThemeToggle />
          {authDataStore ? (
            <ProfileDropdown pb={p.pb} user={authDataStore.record} />
          ) : (
            <Button onClick={() => navigate("/auth/sign-in")}>Sign In</Button>
          )}
        </span>
      }
    />
  );
};
