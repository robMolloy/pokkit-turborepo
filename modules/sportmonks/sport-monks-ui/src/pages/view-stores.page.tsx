import { useSportMonksFixturesBySeasonIdRequestsStore } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsStore";
import { useSportMonksFixturesStore } from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { useSportMonksLeaguesRequestsStore } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsStore";
import { useSportMonksLeaguesStore } from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { useSportMonksMatchDetailsStore } from "@/modules/sportMonksMatchDetails/sportMonksMatchDetailsStore";
import { useSportMonksSeasonsRequestsStore } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsStore";
import { useSportMonksSeasonsStore } from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { useSportMonksStandingsRequestsStore } from "@/modules/sportMonksStandingsRequests/sportMonksStandingsRequestsStore";
import { useSportMonksStandingsStore } from "@/modules/sportMonksStandings/sportMonksStandingsStore";
import { useSportMonksTeamsStore } from "@/modules/sportMonksTeams/sportMonksTeamsStore";
import {
  useAuthMethodsListStore,
  useGlobalUserPermissionsStore,
  useGlobalUserPermissionStore,
  useUserRecordsStore,
  useUserStore,
} from "@repo/pokkit-auth";
import { Button, DisplayAnything } from "@repo/pokkit-components";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";

const useStores = (indexedUseStores: Record<string, () => any>) => {
  const rtn: { [key: string]: any } = {};
  Object.entries(indexedUseStores).forEach(([key, useStore]) => {
    const store = useStore();
    const storeName = key.replace("use", "");

    return (rtn[storeName] = store);
  });
  return rtn;
};

const Page = () => {
  const sportMonksConfigStore = useConfigStore();

  const stores = useStores({
    useSportMonksConfigStore: useConfigStore,
    useUserStore,
    useUserRecordsStore,
    useGlobalUserPermissionStore,
    useGlobalUserPermissionsStore,
    useAuthMethodsListStore,
    useSportMonksFixturesStore,
    useSportMonksFixturesBySeasonIdRequestsStore,
    useSportMonksLeaguesStore,
    useSportMonksLeaguesRequestsStore,
    useSportMonksSeasonsStore,
    useSportMonksSeasonsRequestsStore,
    useSportMonksMatchDetailsStore,
    useSportMonksTeamsStore,
    useSportMonksStandingsStore,
    useSportMonksStandingsRequestsStore,
  });

  return (
    <div>
      <h1>Stores</h1>

      <Button onClick={sportMonksConfigStore.toggleIsDev}>Toggle Is Dev</Button>

      <DisplayAnything title="" data={stores} hideFunctions={true} expandLevel={1} />
    </div>
  );
};

export default Page;
