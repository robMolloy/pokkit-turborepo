import { pb } from "@/config/pocketbaseConfig";
import {
  groupFixturesBySeasonId,
  useSportMonksFixturesStore,
} from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import {
  indexSportMonksLeagues,
  useSportMonksLeaguesStore,
} from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import {
  groupSeasonsByLeagueId,
  indexSportMonksSeasons,
  useSportMonksSeasonsStore,
} from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { Button, MainLayout } from "@repo/pokkit-components";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/pokkit-shadcn";
import React, { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

const useSportMonksData = () => {
  const sportMonksFixturesStore = useSportMonksFixturesStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();

  const indexedSportMonksLeagues = useMemo(() => {
    if (!sportMonksLeaguesStore.data) return sportMonksLeaguesStore.data;
    return indexSportMonksLeagues(sportMonksLeaguesStore.data);
  }, [sportMonksLeaguesStore.data]);

  const indexedSportMonksSeasons = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return indexSportMonksSeasons(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  const groupedSeasonsByLeagueId = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return groupSeasonsByLeagueId(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  const groupedFixturesBySeasonId = useMemo(() => {
    if (!sportMonksFixturesStore.data) return sportMonksFixturesStore.data;
    return groupFixturesBySeasonId(sportMonksFixturesStore.data);
  }, [sportMonksFixturesStore.data]);

  return {
    sportMonksFixturesStore,
    sportMonksSeasonsStore,
    sportMonksLeaguesStore,

    groupedFixturesBySeasonId,
    groupedSeasonsByLeagueId,
    indexedSportMonksSeasons,
    indexedSportMonksLeagues,
  };
};

const FixturesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSeasonId = searchParams.get("seasonId") ?? undefined;

  const {
    sportMonksSeasonsStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
  } = useSportMonksData();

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

      <span>Season filters:</span>

      <Button variant="link" onClick={() => setSearchParams({})} disabled={!selectedSeasonId}>
        Clear all filters
      </Button>

      <div className="flex gap-4 flex-wrap">
        {sportMonksSeasonsStore.data
          ?.sort((a, b) => (parseInt(a.league_id) < parseInt(b.league_id) ? -1 : 1))
          .map((season) => {
            const seasonFixtures = groupedFixturesBySeasonId?.[season.season_id];
            return (
              <Button
                key={season.id}
                onClick={() =>
                  setSearchParams(
                    selectedSeasonId === season.season_id ? {} : { seasonId: season.season_id },
                  )
                }
                variant={selectedSeasonId === season.season_id ? "default" : "secondary"}
              >
                {indexedSportMonksLeagues?.[season.league_id]?.leagueName}: {season.season_name}{" "}
                {seasonFixtures?.length ? `(${seasonFixtures.length})` : ""}
              </Button>
            );
          })}
      </div>
      <br />
      <br />

      {Object.entries(groupedFixturesBySeasonId ?? {}).map(([seasonId, fixtures]) => {
        const isSelected = selectedSeasonId === seasonId;
        if (!isSelected && selectedSeasonId) return <React.Fragment key={seasonId} />;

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
                      <div className="text-center">{fixture.fixture_name}</div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>
                      <div className="rounded-md p-2 bg-white">
                        {league?.leagueImageUrl ? <img src={league.leagueImageUrl} /> : null}
                      </div>
                    </CardDescription>
                  </CardContent>
                  <CardFooter>
                    <div className="text-center">{fixture.result_info}</div>
                  </CardFooter>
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
