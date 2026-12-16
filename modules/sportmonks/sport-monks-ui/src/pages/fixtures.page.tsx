import { pb } from "@/config/pocketbaseConfig";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { Button, MainLayout } from "@repo/pokkit-components";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/pokkit-shadcn";
import { Card } from "@repo/pokkit-components";
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";

const FixturesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSeasonId = searchParams.get("seasonId") ?? undefined;

  const {
    sportMonksSeasonsStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
  } = useSportMonksData();

  const [selectedFixtureIds, setSelectedFixtureIds] = useState<Set<string>>(() => new Set());
  const selectedFixturesCount = Array.from(selectedFixtureIds).length;

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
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
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2 items-center">
            <span>Season filters:</span>

            <Button variant="link" onClick={() => setSearchParams({})} disabled={!selectedSeasonId}>
              Clear all filters
            </Button>
          </div>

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
        </div>

        <div>{selectedFixturesCount} fixtures selected</div>

        {Object.entries(groupedFixturesBySeasonId ?? {}).map(([seasonId, fixtures]) => {
          const isSeasonSelected = selectedSeasonId === seasonId;
          if (!isSeasonSelected && selectedSeasonId) return <React.Fragment key={seasonId} />;

          const season = indexedSportMonksSeasons?.[seasonId];
          const league = season?.league_id
            ? indexedSportMonksLeagues?.[season.league_id]
            : undefined;

          return (
            <div key={seasonId}>
              <h2>
                {league?.leagueName}: {season?.season_name}
              </h2>
              <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
                {fixtures.map((fixture) => (
                  <Card
                    key={fixture.id}
                    checkbox
                    checkboxProps={{
                      checked: selectedFixtureIds.has(fixture.id),
                      onCheckedChange: () => {
                        setSelectedFixtureIds((previous) => {
                          const next = new Set(previous);
                          if (next.has(fixture.id)) next.delete(fixture.id);
                          else next.add(fixture.id);

                          return next;
                        });
                      },
                      "aria-label": `Select ${fixture.fixture_name}`,
                    }}
                  >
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
      </div>
    </MainLayout>
  );
};

export default FixturesPage;
