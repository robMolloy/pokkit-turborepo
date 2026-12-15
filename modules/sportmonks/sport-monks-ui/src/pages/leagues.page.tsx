import { pb } from "@/config/pocketbaseConfig";
import { useSportMonksLeaguesStore } from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { useSportMonksLeaguesRequestsStore } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsStore";
import { Button, LayoutTemplate, MainLayout } from "@repo/pokkit-components";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

const IndexPage = () => {
  const sportMonksLeaguesRequestsStore = useSportMonksLeaguesRequestsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();

  return (
    <MainLayout>
      <div>
        <h1>Leagues </h1>

        <Button onClick={() => createSportMonksLeaguesRequest({ pb })}>Create Leagues</Button>

        <div>Requests: {sportMonksLeaguesRequestsStore.data?.length ?? 0}</div>

        <div>Leagues</div>
        <div className="grid grid-cols-3 gap-4">
          {sportMonksLeaguesStore.data?.map((league) => (
            <Card key={league.id}>
              <CardHeader>
                <CardTitle>{league.leagueName}</CardTitle>
              </CardHeader>
              <CardContent>
                <img src={league.leagueImageUrl} className="bg-white rounded-md" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default IndexPage;
