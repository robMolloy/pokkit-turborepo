import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksTeam } from "@/modules/sportMonksTeams/sportMonksTeamsCollection";
import { MainLayout } from "@repo/pokkit-components";

const TeamCrest = (p: { team: TSportMonksTeam | undefined; label: string }) => {
  if (p.team?.teamImageUrl) {
    return (
      <img
        src={p.team.teamImageUrl}
        alt={p.label}
        className="size-8 shrink-0 rounded-sm bg-white object-contain p-0.5"
      />
    );
  }
  return <div className="size-8 shrink-0 rounded-sm bg-muted" aria-hidden />;
};

const TodaysFixturesPage = () => {
  const todayDate = new Date().toISOString().split("T")[0]!;

  const {
    sportMonksFixturesStore,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
    indexedSportMonksTeamsByTeamId,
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
                const matchDetails = indexedSportMonksMatchDetailsByFixtureId?.[fixture.fixture_id];
                const homeTeam = matchDetails?.home_team_id
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.home_team_id]
                  : undefined;
                const awayTeam = matchDetails?.away_team_id
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.away_team_id]
                  : undefined;
                const homeName = homeTeam?.name;
                const awayName = awayTeam?.name;
                const score = matchDetails?.score;
                const hasTeamRow = homeName || awayName || homeTeam || awayTeam;

                return (
                  <li key={fixture.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:gap-4">
                    <div className="shrink-0 text-muted-foreground text-sm tabular-nums sm:w-48">
                      {fixture.starting_at}
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      {hasTeamRow ? (
                        <div className="flex items-center gap-2 font-medium">
                          <div className="flex min-w-0 flex-1 items-center justify-end gap-2">
                            <span className="truncate text-right">{homeName ?? "Home"}</span>
                            <TeamCrest team={homeTeam} label={homeName ?? "Home team"} />
                          </div>
                          <div className="shrink-0 px-1 text-center text-sm tabular-nums">
                            {score ? (
                              <span className="font-semibold">{score}</span>
                            ) : (
                              <span className="text-muted-foreground">vs</span>
                            )}
                          </div>
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <TeamCrest team={awayTeam} label={awayName ?? "Away team"} />
                            <span className="truncate">{awayName ?? "Away"}</span>
                          </div>
                        </div>
                      ) : (
                        <div className="font-medium">{fixture.fixture_name}</div>
                      )}
                      <div className="text-muted-foreground text-sm">{leagueLabel}</div>
                      {!hasTeamRow && score ? (
                        <div className="text-sm font-semibold tabular-nums">{score}</div>
                      ) : null}
                      {!hasTeamRow && !score && fixture.result_info ? (
                        <div className="text-muted-foreground text-sm">{fixture.result_info}</div>
                      ) : null}
                    </div>
                    {hasTeamRow && !score && fixture.result_info ? (
                      <div className="shrink-0 text-muted-foreground text-sm sm:text-right sm:self-center">
                        {fixture.result_info}
                      </div>
                    ) : null}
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