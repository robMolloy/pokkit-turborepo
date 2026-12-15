import { pb } from "@/config/pocketbaseConfig";
import { useSportMonksLeaguesStore } from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { useSportMonksLeaguesRequestsStore } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsStore";
import { Button } from "@repo/pokkit-components";

const IndexPage = () => {
  const sportMonksLeaguesRequestsStore = useSportMonksLeaguesRequestsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  return (
    <div>
      <div>
        <h1>Leagues </h1>

        <Button
          onClick={() => {
            createSportMonksLeaguesRequest({ pb });
          }}
        >
          Create League Request
        </Button>

        <div>Requests</div>

        {sportMonksLeaguesRequestsStore.data?.map((request) => (
          <div key={request.id}>
            <h2>{request.id}</h2>
            <div>status: {request.status}</div>
          </div>
        ))}

        <div>Leagues</div>

        {sportMonksLeaguesStore.data?.map((league) => (
          <div key={league.id}>
            <h2>{league.id}</h2>
            <div>leagueName: {league.leagueName}</div>
            <div>leagueId: {league.leagueId}</div>
            <img src={league.leagueImageUrl} className="bg-white rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default IndexPage;
