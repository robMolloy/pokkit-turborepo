import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksTeam } from "@/modules/sportMonksTeams/sportMonksTeamsCollection";
import { MainLayout } from "@repo/pokkit-components";

const TeamCrest = (p: { team: TSportMonksTeam | undefined }) => {
  if (p.team?.teamImageUrl) {
    return (
      <img
        src={p.team.teamImageUrl}
        alt={p.team.name}
        className="size-12 shrink-0 rounded-sm bg-white object-contain p-0.5"
      />
    );
  }
  return <div className="size-12 shrink-0 rounded-sm bg-muted" aria-hidden />;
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
      <div className="flex flex-col gap-4 max-w-3xl mx-auto">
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
                const matchDetails = indexedSportMonksMatchDetailsByFixtureId?.[fixture.fixture_id];
                const homeTeam = matchDetails?.home_team_id
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.home_team_id]
                  : undefined;
                const awayTeam = matchDetails?.away_team_id
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.away_team_id]
                  : undefined;

                const hasStarted = fixture.starting_at < new Date().toISOString();

                return (
                  <li key={fixture.id} className="flex flex-col gap-2 p-2 ">
                    <div className="flex justify-center text-muted-foreground text-sm">
                      {league?.leagueName ?? fixture.league_id}
                    </div>
                    <div className="flex gap-8 items-center">
                      <div className="flex flex-col-reverse md:flex-row flex-1 justify-end gap-3 items-center">
                        <div className="text-center">{homeTeam?.name ?? homeTeam?.team_id}</div>
                        <TeamCrest team={homeTeam} />
                      </div>
                      <div className="flex min-w-8 flex-col items-center justify-center text-center">
                        {hasStarted ? (
                          <>
                            <span>
                              {matchDetails?.home_team_score} - {matchDetails?.away_team_score}
                            </span>
                            {matchDetails?.play_status !== "not in play" ? (
                              <span className="text-muted-foreground text-xs">
                                {matchDetails?.play_status === "in play"
                                  ? matchDetails?.match_time
                                  : matchDetails?.play_status}
                              </span>
                            ) : matchDetails?.match_time ? (
                              <span className="text-muted-foreground text-sm">
                                {matchDetails.match_time}
                              </span>
                            ) : null}
                          </>
                        ) : (
                          (() => {
                            const dt = new Date(fixture.starting_at);
                            const hours = dt.getHours().toString().padStart(2, "0");
                            const minutes = dt.getMinutes().toString().padStart(2, "0");
                            return <span>{`${hours}:${minutes}`}</span>;
                          })()
                        )}
                      </div>
                      <div className="flex flex-col md:flex-row flex-1 justify-start gap-3 text-left items-center">
                        <TeamCrest team={awayTeam} />
                        <div className="text-center">{awayTeam?.name ?? awayTeam?.team_id}</div>
                      </div>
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
