import { pb } from "@/config/pocketbaseConfig";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { useSportMonksFixturesBySeasonIdRequestsStore } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsStore";
import { Button } from "@repo/pokkit-components";
import { useState } from "react";

const FixturesPage = () => {
  const sportMonksFixturesBySeasonIdRequestsStore = useSportMonksFixturesBySeasonIdRequestsStore();
  const [sportmonksSeasonId, setSportmonksSeasonId] = useState("");

  return (
    <div>
      <h1>Fixtures by season</h1>

      <label>
        SportMonks season ID
        <input
          type="text"
          value={sportmonksSeasonId}
          onChange={(e) => setSportmonksSeasonId(e.target.value)}
        />
      </label>

      <Button
        onClick={() => {
          createSportMonksFixturesBySeasonIdRequest({
            pb,
            sportmonks_seasonId: sportmonksSeasonId,
          });
        }}
      >
        Create fixtures by season request
      </Button>

      <div>Requests</div>

      {sportMonksFixturesBySeasonIdRequestsStore.data?.map((request) => (
        <div key={request.id}>
          <h2>{request.id}</h2>
          <div>Season: {request.sportmonks_seasonId}</div>
        </div>
      ))}
    </div>
  );
};

export default FixturesPage;