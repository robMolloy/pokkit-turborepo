import { pb } from "@/config/pocketbaseConfig";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useSportMonksLeaguesStore } from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { useSportMonksLeaguesRequestsStore } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsStore";
import { useSportMonksLeaguesResponsesStore } from "@/modules/sportMonksLeaguesResponses/sportMonksLeaguesResponsesStore";
import {
  groupSeasonsByLeagueId,
  useSportMonksSeasonsStore,
} from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { Button, MainLayout } from "@repo/pokkit-components";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@repo/pokkit-shadcn";
import { useMemo } from "react";

const IndexPage = () => {
  const appNavigation = useAppNavigation();
  const sportMonksLeaguesRequestsStore = useSportMonksLeaguesRequestsStore();
  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();

  const groupedSeasonsByLeagueId = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return groupSeasonsByLeagueId(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  return (
    <MainLayout>
      <div>
        <h1>Leagues </h1>

        <Button onClick={() => createSportMonksLeaguesRequest({ pb })}>Create Leagues</Button>
        <Button onClick={() => createSportMonksSeasonsRequest({ pb })}>Create Seasons</Button>

        <div>Requests: {sportMonksLeaguesRequestsStore.data?.length ?? 0}</div>
        <div>Responses: {sportMonksLeaguesResponsesStore.data?.length ?? 0}</div>

        <div>Leagues</div>
        <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
          {sportMonksLeaguesStore.data?.map((league) => (
            <Card
              key={league.id}
              className="hover:bg-secondary cursor-pointer"
              onClick={() => appNavigation.navigateToSeasons({ leagueId: league.leagueId })}
            >
              <CardHeader>
                <CardTitle>{league.leagueName}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-white rounded-sm p-2">
                  <img src={league.leagueImageUrl} />
                </div>
              </CardContent>
              <CardFooter>
                <div>Seasons: {groupedSeasonsByLeagueId?.[league.id]?.length ?? 0}</div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default IndexPage;
