import { pb } from "@/config/pocketbaseConfig";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { TSportMonksSeason } from "@/modules/sportMonksSeasons/sportMonksSeasonsCollection";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import {
  Button,
  Card,
  DisplayAnything,
  ErrorIndicator,
  MainLayout,
  SimpleHoverCard,
} from "@repo/pokkit-components";
import { CardContent, CardFooter, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

const DisplayLeagueCard = (p: {
  league: TSportMonksLeague;
  seasons?: TSportMonksSeason[];
  onClick: () => void;
  topLeft?: React.ReactNode;
  bottomLeft?: React.ReactNode;
}) => {
  return (
    <Card
      className="hover:bg-secondary cursor-pointer"
      onClick={p.onClick}
      topLeft={p.topLeft}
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

  const configStore = useConfigStore();

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h1>Leagues </h1>

          <div className="flex gap-2">
            <Button onClick={() => createSportMonksLeaguesRequest({ pb })}>Create Leagues</Button>
            <Button onClick={() => createSportMonksSeasonsRequest({ pb })}>Create Seasons</Button>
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
              topLeft={
                configStore.data.isDev && (
                  <div className="p-2">
                    {(() => {
                      const messages: string[] = [];
                      if (groupedSeasonsByLeagueId === undefined)
                        messages.push("Seasons are missing");
                      const hasMissingData = messages.length > 0;
                      if (!hasMissingData) {
                        messages.push("League and seasons loaded");
                      }
                      return (
                        <ErrorIndicator
                          status={hasMissingData ? "error" : "success"}
                          messages={messages}
                        />
                      );
                    })()}
                  </div>
                )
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
