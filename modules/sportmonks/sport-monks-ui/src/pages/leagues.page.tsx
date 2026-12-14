import { pb } from "@/config/pocketbaseConfig";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { useSportMonksLeaguesRequestsStore } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsStore";
import { Button } from "@repo/pokkit-components";

const IndexPage = () => {
  const sportMonksLeaguesRequestsStore = useSportMonksLeaguesRequestsStore();
  return (
    <div>
      <h1>Leagues</h1>

      <Button
        onClick={() => {
          createSportMonksLeaguesRequest({ pb });
        }}
      >
        Create League Request
      </Button>

      <div>Requests</div>

      {sportMonksLeaguesRequestsStore.data?.map((request) => (
        <div>
          <h2>{request.id}</h2>
        </div>
      ))}
    </div>
  );
};

export default IndexPage;
