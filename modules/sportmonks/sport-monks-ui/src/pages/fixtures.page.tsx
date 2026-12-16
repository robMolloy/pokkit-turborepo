import { pb } from "@/config/pocketbaseConfig";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { Button, MainLayout } from "@repo/pokkit-components";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/pokkit-shadcn";
import { ArrowLeft } from "lucide-react";
import React from "react";
import { useSearchParams } from "react-router-dom";

const FixturesPage = () => {
  const appNavigation = useAppNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSeasonId = searchParams.get("seasonId") ?? undefined;

  const {
    sportMonksSeasonsStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
  } = useSportMonksData();

  const selectedSeason = selectedSeasonId
    ? indexedSportMonksSeasons?.[selectedSeasonId]
    : undefined;

  return (
    <MainLayout>
      <Button
        variant="link"
        className="w-fit p-0 h-auto text-muted-foreground gap-1 mb-4"
        onClick={() =>
          appNavigation.navigateToSeasons(
            selectedSeason?.league_id ? { leagueId: selectedSeason.league_id } : undefined,
          )
        }
      >
        <ArrowLeft className="size-4" />
        Back to seasons
      </Button>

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
