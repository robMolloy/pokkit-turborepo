import { pb } from "@/config/pocketbaseConfig";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { useSportMonksFixturesBySeasonIdRequestsStore } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsStore";
import { useSportMonksFixturesStore } from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { Button } from "@repo/pokkit-components";
import { useState } from "react";
import { useSportMonksSeasonsStore } from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";

const FixturesPage = () => {
  const [sportmonks_seasonId, setSportmonks_seasonId] = useState<string>();
  const sportMonksFixturesBySeasonIdRequestsStore = useSportMonksFixturesBySeasonIdRequestsStore();
  const sportMonksFixturesStore = useSportMonksFixturesStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();

  return (
    <div>
      <h1>Fixtures</h1>

      <div>
        <label htmlFor="sportmonks-season-id">SportMonks season id</label>
        <input
          id="sportmonks-season-id"
          type="text"
          value={sportmonks_seasonId}
          onChange={(e) => setSportmonks_seasonId(e.target.value)}
        />
      </div>

      <Button
        disabled={!sportmonks_seasonId}
        onClick={() => {
          if (!sportmonks_seasonId) return;
          createSportMonksFixturesBySeasonIdRequest({ pb, data: { sportmonks_seasonId } });
        }}
      >
        Create Fixtures By Season Id Request {sportmonks_seasonId ? `(${sportmonks_seasonId})` : ""}
      </Button>

      <div>Requests</div>

      {sportMonksFixturesBySeasonIdRequestsStore.data?.map((request) => (
        <div key={request.id}>
          <h2>{request.id}</h2>
          <div>season: {request.sportmonks_seasonId}</div>
        </div>
      ))}

      <div>Fixtures</div>

      {sportMonksFixturesStore.data?.map((fixture) => (
        <div key={fixture.id}>
          <h2>{fixture.id}</h2>
        </div>
      ))}

      <div>Seasons</div>

      {sportMonksSeasonsStore.data?.map((season) => (
        <div key={season.id} onClick={() => setSportmonks_seasonId(season.season_id)}>
          <h2>{season.id}</h2>
          <p>{season.season_name}</p>
          <p>{season.season_id}</p>
        </div>
      ))}
    </div>
  );
};

export default FixturesPage;
