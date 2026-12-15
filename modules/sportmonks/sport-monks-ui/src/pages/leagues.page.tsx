import { pb } from "@/config/pocketbaseConfig";
import { useSportMonksLeaguesStore } from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { createSportMonksLeaguesRequest } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsApi";
import { useSportMonksLeaguesRequestsStore } from "@/modules/sportMonksLeaguesRequests/sportMonksLeaguesRequestsStore";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { useSportMonksFixturesBySeasonIdRequestsStore } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsStore";
import { useSportMonksFixturesStore } from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { Button } from "@repo/pokkit-components";
import { useState } from "react";

const IndexPage = () => {
  const [sportmonksSeasonId, setSportmonksSeasonId] = useState("");
  const sportMonksFixturesBySeasonIdRequestsStore = useSportMonksFixturesBySeasonIdRequestsStore();
  const sportMonksFixturesStore = useSportMonksFixturesStore();
  const sportMonksLeaguesRequestsStore = useSportMonksLeaguesRequestsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  return (
    <div>
      <div>
        <h1>Leagues {sportmonksSeasonId ? ` (${sportmonksSeasonId})` : ""}</h1>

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
            <img src={league.leagueImageUrl} className="bg-white" />
          </div>
        ))}
      </div>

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
            createSportMonksFixturesBySeasonIdRequest({
              pb,
              sportmonks_seasonId: sportmonksSeasonId,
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
    </div>
  );
};

export default IndexPage;
