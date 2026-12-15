import { pb } from "@/config/pocketbaseConfig";
import { useSportMonksFixturesStore } from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { useSportMonksSeasonsStore } from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { useSportMonksSeasonsRequestsStore } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsStore";
import { Button } from "@repo/pokkit-components";

const IndexPage = () => {
  const sportMonksSeasonsRequestsStore = useSportMonksSeasonsRequestsStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  return (
    <div>
      <h1>Seasons</h1>

      <Button
        onClick={() => {
          createSportMonksSeasonsRequest({ pb });
        }}
      >
        Create Seasons Request
      </Button>

      <div>Requests</div>

      {sportMonksSeasonsRequestsStore.data?.map((request) => (
        <div key={request.id}>
          <h2>{request.id}</h2>
        </div>
      ))}

      <div>Fixtures</div>

      {sportMonksSeasonsStore.data?.map((season) => (
        <div key={season.id}>
          <h2>{season.id}</h2>
          <p>{season.season_name}</p>
          <p>{season.season_id}</p>
        </div>
      ))}
    </div>
  );
};

export default IndexPage;
