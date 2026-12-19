import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import type { TSportMonksTeam } from "@/modules/sportMonksTeams/sportMonksTeamsCollection";
import { MainLayout } from "@repo/pokkit-components";

const parseFixtureTeamNames = (fixtureName: string): { home: string; away: string } | null => {
  const parts = fixtureName.split(/\s+vs\.?\s+/i);
  if (parts.length !== 2) return null;
  return { home: parts[0]!.trim(), away: parts[1]!.trim() };
};

const TeamLogo = ({ team, label }: { team: TSportMonksTeam | undefined; label: string }) => {
  if (!team?.teamImageUrl) {
    return <span className="text-sm font-medium truncate">{label}</span>;
  }

  return (
    <img
      src={team.teamImageUrl}
      alt={team.name || label}
      title={team.name || label}
      className="h-8 w-8 shrink-0 object-contain"
    />
  );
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
                const score = matchDetails?.score;
                const parsedTeamNames = parseFixtureTeamNames(fixture.fixture_name);
                const homeTeam = matchDetails
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.home_team_id]
                  : undefined;
                const awayTeam = matchDetails
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.away_team_id]
                  : undefined;
                const homeLabel = homeTeam?.name ?? parsedTeamNames?.home ?? fixture.fixture_name;
                const awayLabel = awayTeam?.name ?? parsedTeamNames?.away ?? "";
                const showTeamRow = matchDetails !== undefined || parsedTeamNames !== null;

                return (
                  <li key={fixture.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:gap-4">
                    <div className="shrink-0 text-muted-foreground text-sm tabular-nums sm:w-48">
                      {fixture.starting_at}
                    </div>
                    <div className="min-w-0 flex-1 flex flex-col gap-1">
                      {showTeamRow && awayLabel ? (
                        <div className="flex items-center gap-2 min-w-0">
                          <TeamLogo team={homeTeam} label={homeLabel} />
                          <span className="text-sm font-medium truncate">{homeLabel}</span>
                          <span className="text-muted-foreground text-xs shrink-0">vs</span>
                          <span className="text-sm font-medium truncate text-right flex-1">
                            {awayLabel}
                          </span>
                          <TeamLogo team={awayTeam} label={awayLabel} />
                        </div>
                      ) : (
                        <div className="font-medium">{fixture.fixture_name}</div>
                      )}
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