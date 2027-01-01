import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { useAppNavigation } from "@/modules/appHelpers/appNavigation";
import { useAppSearchParams } from "@/modules/appHelpers/appSearchParams";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { DisplayLeagueCard } from "@/modules/sportMonksLeagues/DisplayLeagueCard";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { Button, DisplayAnything, MainLayout, SimpleHoverCard } from "@repo/pokkit-components";
import { toast } from "sonner";

const IndexPage = () => {
  const appNavigation = useAppNavigation();
  const appSearchParams = useAppSearchParams();

  const { groupedSeasonsByLeagueId, sportMonksLeaguesStore } = useSportMonksData();

  const configStore = useConfigStore();

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h1>Manage Leagues</h1>

          <div className="flex gap-2">
            <Button
              onClick={async () => {
                const resp = await createSportMonksLeaguesRequest({ pb });
                const toastFn = resp.success ? toast.success : toast.error;
                toastFn(...createToastProps(resp.messages));
              }}
            >
              Create Leagues
            </Button>
            <Button
              onClick={async () => {
                const resp = await createSportMonksSeasonsRequest({ pb });
                const toastFn = resp.success ? toast.success : toast.error;
                toastFn(...createToastProps(resp.messages));
              }}
            >
              Create Seasons
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
          {sportMonksLeaguesStore.data?.map((league) => (
            <DisplayLeagueCard
              key={league.id}
              league={league}
              seasons={groupedSeasonsByLeagueId?.[league.sportmonks_leagueId]}
              onClick={() =>
                appNavigation.navigateToSeasons({ leagueId: appSearchParams.leagueId })
              }
              bottomLeft={
                configStore.data.isDev && (
                  <SimpleHoverCard trigger="Check Data">
                    <DisplayAnything data={{ league }} title={""} hideFunctions expandLevel={1} />
                  </SimpleHoverCard>
                )
              }
            />
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default IndexPage;
