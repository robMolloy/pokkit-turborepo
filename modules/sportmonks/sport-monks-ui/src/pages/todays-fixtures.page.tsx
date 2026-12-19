import { FixtureTeamMatchupRow } from "@/modules/sportMonksFixtures/resolveFixtureTeams";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { MainLayout } from "@repo/pokkit-components";

const TodaysFixturesPage = () => {
  const todayDate = new Date().toISOString().split("T")[0]!;

  const {
    sportMonksFixturesStore,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
    indexedSportMonksTeams,
    indexedSportMonksTeamsByName,
  } = useSportMonksData();

  const fixturesData = sportMonksFixturesStore.data;
  const todaysFixtures =
    fixturesData === undefined || fixturesData === null
      ? fixturesData
      : fixturesData.filter((fixture) => fixture.starting_at.startsWith(todayDate));

  return (
    <MainLayout>
      <div className="flex flex-col gap-4 max-w-3xl">
        <h1>Today&apos;s fixtures</h1>

        {todaysFixtures === undefined ? (
          <p>Loading fixtures…</p>
        ) : todaysFixtures === null ? (
          <p>Fixtures could not be loaded.</p>
        ) : todaysFixtures.length === 0 ? (
          <p>No fixtures in the store scheduled for today.</p>
        ) : (
          <>
            <p className="text-muted-foreground">
              {todaysFixtures.length} fixture{todaysFixtures.length === 1 ? "" : "s"}
            </p>
            <ul className="divide-y rounded-md border">
              {todaysFixtures.map((fixture) => {
                const season = indexedSportMonksSeasons?.[fixture.season_id];
                const league =
                  season?.league_id !== undefined
                    ? indexedSportMonksLeagues?.[season.league_id]
                    : undefined;
                const leagueLabel = league?.leagueName ?? fixture.league_id;
                const score =
                  indexedSportMonksMatchDetailsByFixtureId?.[fixture.fixture_id]?.score;

                return (
                  <li key={fixture.id} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:gap-4">
                    <div className="shrink-0 text-muted-foreground text-sm tabular-nums sm:w-48">
                      {fixture.starting_at}
                    </div>
                    <div className="min-w-0 flex-1">
                      <FixtureTeamMatchupRow
                        fixture={fixture}
                        indexedSportMonksTeams={indexedSportMonksTeams ?? undefined}
                        indexedSportMonksTeamsByName={indexedSportMonksTeamsByName ?? undefined}
                      />
                      <div className="text-muted-foreground text-sm">{leagueLabel}</div>
                    </div>
                    <div className="shrink-0 text-sm sm:text-right">
                      {score ? (
                        <span className="font-semibold">{score}</span>
                      ) : fixture.result_info ? (
                        <span className="text-muted-foreground">{fixture.result_info}</span>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default TodaysFixturesPage;