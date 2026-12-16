import { LeagueFilterSelect } from "@/components/sportMonksFilters/LeagueFilterSelect";
import { SeasonFilterSelect } from "@/components/sportMonksFilters/SeasonFilterSelect";
import { SportMonksFilterToolbar } from "@/components/sportMonksFilters/SportMonksFilterToolbar";
import { pb } from "@/config/pocketbaseConfig";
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
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

const FixturesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSeasonId = searchParams.get("seasonId") ?? undefined;

  const {
    sportMonksSeasonsStore,
    groupedFixturesBySeasonId,
    groupedSeasonsByLeagueId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
  } = useSportMonksData();

  const leagueIds = useMemo(
    () =>
      Object.keys(groupedSeasonsByLeagueId ?? {}).sort((a, b) => (parseInt(a) < parseInt(b) ? -1 : 1)),
    [groupedSeasonsByLeagueId],
  );

  const leagueIdFromParams = searchParams.get("leagueId") ?? undefined;
  const selectedSeason = selectedSeasonId ? indexedSportMonksSeasons?.[selectedSeasonId] : undefined;
  const selectedLeagueId = selectedSeason?.league_id ?? leagueIdFromParams;

  const fixtureCountBySeasonId = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const [seasonId, fixtures] of Object.entries(groupedFixturesBySeasonId ?? {})) {
      counts[seasonId] = fixtures.length;
    }
    return counts;
  }, [groupedFixturesBySeasonId]);

  const fixturesForSelectedSeason = selectedSeasonId
    ? (groupedFixturesBySeasonId?.[selectedSeasonId] ?? [])
    : [];

  const selectedLeague = selectedLeagueId
    ? indexedSportMonksLeagues?.[selectedLeagueId]
    : undefined;

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1>Fixtures</h1>

          <Button
            disabled={!selectedSeasonId}
            onClick={() => {
              createSportMonksFixturesBySeasonIdRequest({
                pb,
                data: { sportmonks_seasonId: selectedSeasonId! },
              });
            }}
          >
            Create fixtures request
            {selectedSeasonId ? ` (${selectedSeasonId})` : ""}
          </Button>
        </div>

        <SportMonksFilterToolbar>
          <LeagueFilterSelect
            leagueIds={leagueIds}
            indexedSportMonksLeagues={indexedSportMonksLeagues ?? undefined}
            value={selectedLeagueId}
            onValueChange={(leagueId) => setSearchParams({ leagueId })}
          />
          <SeasonFilterSelect
            seasons={sportMonksSeasonsStore.data ?? []}
            indexedSportMonksLeagues={indexedSportMonksLeagues ?? undefined}
            fixtureCountBySeasonId={fixtureCountBySeasonId}
            value={selectedSeasonId}
            leagueId={selectedLeagueId}
            disabled={!selectedLeagueId}
            onValueChange={(seasonId) => setSearchParams({ seasonId })}
          />
          <Button
            variant="outline"
            onClick={() => setSearchParams({})}
            disabled={!selectedSeasonId && !selectedLeagueId}
          >
            Clear
          </Button>
        </SportMonksFilterToolbar>

        {!selectedSeasonId ? (
          <p className="text-muted-foreground">
            {selectedLeagueId
              ? "Select a season to view fixtures."
              : "Choose a league and season to view fixtures. You can also open a season from the Seasons page."}
          </p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {selectedLeague?.leagueName ?? `League ${selectedLeagueId}`} ·{" "}
              {selectedSeason?.season_name} · {fixturesForSelectedSeason.length} fixture
              {fixturesForSelectedSeason.length === 1 ? "" : "s"}
            </p>

            <div className="grid grid-cols-[repeat(auto-fill,200px)] justify-center gap-4">
              {fixturesForSelectedSeason.map((fixture) => (
                <Card key={fixture.id}>
                  <CardHeader>
                    <CardTitle>
                      <div className="text-center">{fixture.fixture_name}</div>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription>
                      <div className="rounded-md bg-white p-2">
                        {selectedLeague?.leagueImageUrl ? (
                          <img src={selectedLeague.leagueImageUrl} alt="" />
                        ) : null}
                      </div>
                    </CardDescription>
                  </CardContent>
                  <CardFooter>
                    <div className="text-center">{fixture.result_info}</div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default FixturesPage;