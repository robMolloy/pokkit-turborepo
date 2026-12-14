import { pb } from "@/config/pocketbaseConfig";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { useSportMonksFixturesBySeasonIdRequestsStore } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsStore";
import { useSportMonksFixturesStore } from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { Button } from "@repo/pokkit-components";
import { useState } from "react";

const FixturesPage = () => {
  const [sportmonksSeasonId, setSportmonksSeasonId] = useState("");
  const sportMonksFixturesBySeasonIdRequestsStore = useSportMonksFixturesBySeasonIdRequestsStore();
  const sportMonksFixturesStore = useSportMonksFixturesStore();

  return (
    <div>
      <h1>Fixtures</h1>

      <div>
        <label htmlFor="sportmonks-season-id">SportMonks season id</label>
        <input
          id="sportmonks-season-id"
          type="text"
          value={sportmonksSeasonId}
          onChange={(e) => setSportmonksSeasonId(e.target.value)}
        />
      </div>

      <Button
        onClick={() => {
          if (!sportmonksSeasonId.trim()) return;
          createSportMonksFixturesBySeasonIdRequest({
            pb,
            sportmonks_seasonId: sportmonksSeasonId.trim(),
          });
        }}
      >
        Create Fixtures By Season Id Request
      </Button>

      <div>Requests</div>

      {sportMonksFixturesBySeasonIdRequestsStore.data?.map((request) => (
        <div key={request.id}>
          <h2>{request.id}</h2>
          <div>season: {request.sportmonks_seasonId}</div>
          <div>status: {request.status}</div>
        </div>
      ))}

      <div>Fixtures</div>

      {sportMonksFixturesStore.data?.map((fixture) => (
        <div key={fixture.id}>
          <h2>{fixture.id}</h2>
        </div>
      ))}
    </div>
  );
};

export default FixturesPage;