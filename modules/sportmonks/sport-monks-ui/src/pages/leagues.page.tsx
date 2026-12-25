import { pb } from "@/config/pocketbaseConfig";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import {
  toastSportMonksRequestResult,
  useToastOnSportMonksTerminalResponses,
} from "@/modules/SportMonksData/useToastOnSportMonksTerminalResponses";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { useSportMonksLeaguesResponsesStore } from "@/modules/sportMonksLeaguesResponses/sportMonksLeaguesResponsesStore";
import { TSportMonksSeason } from "@/modules/sportMonksSeasons/sportMonksSeasonsCollection";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import {
  Button,
  Card,
  DisplayAnything,
  MainLayout,
  SimpleHoverCard,
} from "@repo/pokkit-components";
import { CardContent, CardFooter, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

const DisplayLeagueCard = (p: {
  league: TSportMonksLeague;
  seasons?: TSportMonksSeason[];
  onClick: () => void;
  bottomLeft?: React.ReactNode;
}) => {
  return (
    <Card
      className="hover:bg-secondary cursor-pointer"
      onClick={p.onClick}
      bottomLeft={p.bottomLeft}
    >
      <CardHeader>
        <CardTitle>{p.league.leagueName}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-white rounded-sm p-2">
          <img src={p.league.leagueImageUrl} />
        </div>
      </CardContent>
      <CardFooter>
        <div>Seasons: {p.seasons?.length ?? 0}</div>
      </CardFooter>
    </Card>
  );
};

const IndexPage = () => {
  const appNavigation = useAppNavigation();

  const { groupedSeasonsByLeagueId, sportMonksLeaguesStore } = useSportMonksData();

  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();

  useToastOnSportMonksTerminalResponses({
    responses: sportMonksLeaguesResponsesStore.data,
    successMessage: "Sport Monks leagues fetch completed successfully",
    failedMessage: "Sport Monks leagues fetch failed",
  });

  useToastOnSportMonksTerminalResponses({
    responses: sportMonksSeasonsResponsesStore.data,
    successMessage: "Sport Monks seasons fetch completed successfully",
    failedMessage: "Sport Monks seasons fetch failed",
  });

  const configStore = useConfigStore();

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h1>Leagues </h1>

          <div className="flex gap-2">
            <Button
              onClick={async () => {
                const resp = await createSportMonksLeaguesRequest({ pb });
                toastSportMonksRequestResult(resp);
              }}
            >
              Create Leagues
            </Button>
            <Button
              onClick={async () => {
                const resp = await createSportMonksSeasonsRequest({ pb });
                toastSportMonksRequestResult(resp);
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
                appNavigation.navigateToSeasons({
                  leagueId: String(league.sportmonks_leagueId),
                })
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
