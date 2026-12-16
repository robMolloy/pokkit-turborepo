import { pb } from "@/config/pocketbaseConfig";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { useSportMonksFixturesBySeasonIdRequestsStore } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsStore";
import {
  groupFixturesBySeasonId,
  useSportMonksFixturesStore,
} from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { Button, MainLayout } from "@repo/pokkit-components";
import { useMemo, useState } from "react";
import {
  indexSportMonksSeasons,
  useSportMonksSeasonsStore,
} from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { useSearchParams } from "react-router-dom";
import { useSportMonksFixturesBySeasonIdResponsesStore } from "@/modules/sportMonksFixturesBySeasonIdResponses/sportMonksFixturesBySeasonIdResponsesStore";
import {
  indexSportMonksLeagues,
  useSportMonksLeaguesStore,
} from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import { Card, CardDescription, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

const FixturesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSeasonId = searchParams.get("seasonId") ?? undefined;

  const sportMonksFixturesBySeasonIdRequestsStore = useSportMonksFixturesBySeasonIdRequestsStore();
  const sportMonksFixturesBySeasonIdResponsesStore =
    useSportMonksFixturesBySeasonIdResponsesStore();

  const sportMonksFixturesStore = useSportMonksFixturesStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();

  const groupedFixturesBySeasonId = useMemo(() => {
    if (!sportMonksFixturesStore.data) return sportMonksFixturesStore.data;
    return groupFixturesBySeasonId(sportMonksFixturesStore.data);
  }, [sportMonksFixturesStore.data]);

  const indexedSportMonksSeasons = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return indexSportMonksSeasons(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  const indexedSportMonksLeagues = useMemo(() => {
    if (!sportMonksLeaguesStore.data) return sportMonksLeaguesStore.data;
    return indexSportMonksLeagues(sportMonksLeaguesStore.data);
  }, [sportMonksLeaguesStore.data]);

  return (
    <MainLayout>
      <h1>Fixtures</h1>

      <Button
        disabled={!selectedSeasonId}
        onClick={() => {
          createSportMonksFixturesBySeasonIdRequest({
            pb,
            data: { sportmonks_seasonId: selectedSeasonId! }, // disabled if no selectedSeasonId
          });
        }}
      >
        Create Fixtures By Season Id Request {selectedSeasonId ? `(${selectedSeasonId})` : ""}
      </Button>

      <br />
      <br />

      <div>Requests ({sportMonksFixturesBySeasonIdRequestsStore.data?.length ?? 0})</div>
      <div>Responses ({sportMonksFixturesBySeasonIdResponsesStore.data?.length ?? 0})</div>

      <br />

      <span>Season filters:</span>

      <Button variant="link" onClick={() => setSearchParams({})} disabled={!selectedSeasonId}>
        Clear all filters
      </Button>

      <div className="flex gap-4 flex-wrap">
        {sportMonksSeasonsStore.data?.map((season) => (
          <Button
            key={season.id}
            onClick={() =>
              setSearchParams(
                selectedSeasonId === season.season_id ? {} : { seasonId: season.season_id },
              )
            }
            variant={selectedSeasonId === season.season_id ? "default" : "secondary"}
          >
            {indexedSportMonksLeagues?.[season.league_id]?.leagueName}: {season.season_name}
          </Button>
        ))}
      </div>
      <br />
      <br />

      {Object.entries(groupedFixturesBySeasonId ?? {}).map(([seasonId, fixtures]) => {
        const season = indexedSportMonksSeasons?.[seasonId];
        const league = season?.league_id ? indexedSportMonksLeagues?.[season.league_id] : undefined;

        return (
          <div key={seasonId}>
            <h2>
              {league?.leagueName}: {season?.season_name}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
              {fixtures.map((fixture) => (
                <Card key={fixture.id}>
                  <CardHeader>
                    <CardTitle>
                      {league?.leagueImageUrl ? <img src={league.leagueImageUrl} /> : null}
                    </CardTitle>
                    <CardDescription>season: {fixture.fixture_id}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </MainLayout>
  );
};

export default FixturesPage;
