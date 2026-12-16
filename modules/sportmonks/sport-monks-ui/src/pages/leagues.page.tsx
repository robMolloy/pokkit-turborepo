import { pb } from "@/config/pocketbaseConfig";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { Button, MainLayout } from "@repo/pokkit-components";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

const IndexPage = () => {
  const appNavigation = useAppNavigation();

  const { groupedSeasonsByLeagueId, sportMonksLeaguesStore } = useSportMonksData();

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
                <div>Seasons: {groupedSeasonsByLeagueId?.[league.leagueId]?.length ?? 0}</div>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default IndexPage;
