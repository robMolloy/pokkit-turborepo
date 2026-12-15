import { pb } from "@/config/pocketbaseConfig";
import { useSportMonksLeaguesStore } from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { useSportMonksLeaguesRequestsStore } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsStore";
import { useSportMonksLeaguesResponsesStore } from "@/modules/sportMonksLeaguesResponses/sportMonksLeaguesResponsesStore";
import { Button, MainLayout } from "@repo/pokkit-components";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

const IndexPage = () => {
  const sportMonksLeaguesRequestsStore = useSportMonksLeaguesRequestsStore();
  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();

  return (
    <MainLayout>
      <div>
        <h1>Leagues </h1>

        <Button onClick={() => createSportMonksLeaguesRequest({ pb })}>Create Leagues</Button>

        <div>Requests: {sportMonksLeaguesRequestsStore.data?.length ?? 0}</div>
        <div>Responses: {sportMonksLeaguesResponsesStore.data?.length ?? 0}</div>

        <div>Leagues</div>
        <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
          {sportMonksLeaguesStore.data?.map((league) => (
            <Card key={league.id}>
              <CardHeader>
                <CardTitle>{league.leagueName}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-white rounded-sm p-2">
                  <img src={league.leagueImageUrl} />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
};

export default IndexPage;
