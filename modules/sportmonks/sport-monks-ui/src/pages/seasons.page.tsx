import { pb } from "@/config/pocketbaseConfig";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { useSportMonksLeaguesStore } from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { useSportMonksSeasonsStore } from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { useSportMonksSeasonsRequestsStore } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsStore";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import { Button } from "@repo/pokkit-components";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/pokkit-shadcn";
import { useMemo } from "react";

const IndexPage = () => {
  const sportMonksSeasonsRequestsStore = useSportMonksSeasonsRequestsStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();

  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  const indexedSportMonksLeagues = useMemo(() => {
    const result: Record<string, TSportMonksLeague> = {};
    sportMonksLeaguesStore.data?.forEach((league) => {
      result[league.leagueId] = league;
    });
    return result;
  }, [sportMonksLeaguesStore.data]);

  return (
    <div>
      <h1>Seasons</h1>

      <Button onClick={() => createSportMonksSeasonsRequest({ pb })}>Create Seasons Request</Button>

      <div>Requests</div>

      <div>Requests: {sportMonksSeasonsRequestsStore.data?.length ?? 0}</div>
      <div>Responses: {sportMonksSeasonsResponsesStore.data?.length ?? 0}</div>

      <div>Seasons</div>

      <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
        {sportMonksSeasonsStore.data?.map((season) => {
          const league = indexedSportMonksLeagues[season.league_id];
          return (
            <Card key={season.id}>
              <CardHeader>
                <CardTitle>{league?.leagueName}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{season.season_name}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
      <pre>{JSON.stringify({ indexedSportMonksLeagues }, null, 2)}</pre>
      <pre>{JSON.stringify({ sportMonksSeasonsStore }, null, 2)}</pre>
    </div>
  );
};

export default IndexPage;
