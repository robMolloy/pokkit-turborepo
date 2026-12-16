import { pb } from "@/config/pocketbaseConfig";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import {
  indexSportMonksLeagues,
  useSportMonksLeaguesStore,
} from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import {
  groupSeasonsByLeagueId,
  useSportMonksSeasonsStore,
} from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { useSportMonksSeasonsRequestsStore } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsStore";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import { Button, MainLayout } from "@repo/pokkit-components";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/pokkit-shadcn";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

const IndexPage = () => {
  const appNavigation = useAppNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLeagueId = searchParams.get("leagueId") ?? undefined;

  const sportMonksSeasonsRequestsStore = useSportMonksSeasonsRequestsStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();

  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  const indexedSportMonksLeagues = useMemo(() => {
    if (!sportMonksLeaguesStore.data) return sportMonksLeaguesStore.data;
    return indexSportMonksLeagues(sportMonksLeaguesStore.data);
  }, [sportMonksLeaguesStore.data]);

  const groupedSeasonsByLeagueId = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return groupSeasonsByLeagueId(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  return (
    <MainLayout>
      <h1>Seasons</h1>

      <Button onClick={() => createSportMonksSeasonsRequest({ pb })}>Create Seasons Request</Button>
      <br />
      <br />

      <div>Requests: {sportMonksSeasonsRequestsStore.data?.length ?? 0}</div>
      <div>Responses: {sportMonksSeasonsResponsesStore.data?.length ?? 0}</div>

      <br />
      <br />

      <span>Filters:</span>

      <Button variant="link" onClick={() => setSearchParams({})} disabled={!selectedLeagueId}>
        Clear all filters
      </Button>
      <div className="flex gap-4">
        {Object.entries(groupedSeasonsByLeagueId ?? {}).map(([leagueId]) => {
          const league = indexedSportMonksLeagues?.[leagueId];
          return (
            <Button
              key={leagueId}
              onClick={() => setSearchParams(leagueId === selectedLeagueId ? {} : { leagueId })}
              variant={selectedLeagueId === leagueId ? "default" : "secondary"}
            >
              {league?.leagueName ?? `Unknown League => ${leagueId}`} ({leagueId})
            </Button>
          );
        })}
      </div>
      <br />
      <br />
      <div className="flex flex-col gap-8">
        {Object.entries(groupedSeasonsByLeagueId ?? {}).map(([leagueId, seasons]) => {
          const isSelected = selectedLeagueId === leagueId;
          if (!isSelected && selectedLeagueId) return <></>;

          const league = indexedSportMonksLeagues?.[leagueId];
          return (
            <div key={leagueId}>
              <h2>{league?.leagueName ?? `Unknown League => ${leagueId}`}</h2>
              <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
                {seasons.map((season) => (
                  <Card
                    key={season.id}
                    className="hover:bg-secondary cursor-pointer"
                    onClick={() => appNavigation.navigateToFixtures({ seasonId: season.season_id })}
                  >
                    <CardHeader>
                      <CardTitle>
                        {league ? (
                          <div className="bg-white rounded-sm p-2">
                            <img src={league.leagueImageUrl} />
                          </div>
                        ) : (
                          <div>Unknown League ({leagueId})</div>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-center">{season.season_name}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
};

export default IndexPage;
