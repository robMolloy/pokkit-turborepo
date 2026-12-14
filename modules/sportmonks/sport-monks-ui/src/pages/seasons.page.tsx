import { pb } from "@/config/pocketbaseConfig";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { useSportMonksSeasonsRequestsStore } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsStore";
import { Button } from "@repo/pokkit-components";

const IndexPage = () => {
  const sportMonksSeasonsRequestsStore = useSportMonksSeasonsRequestsStore();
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
    </div>
  );
};

export default IndexPage;