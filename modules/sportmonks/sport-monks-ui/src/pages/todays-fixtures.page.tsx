import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksTeam } from "@/modules/sportMonksTeams/sportMonksTeamsCollection";
import { DisplayAnything, MainLayout } from "@repo/pokkit-components";
import { Football } from "lucide-react";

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
                      <div className="flex flex-col min-w-8 text-center">
                        {matchDetails?.play_status !== "not in play" && (
                          <div className="text-muted-foreground text-xs">
                            {matchDetails?.play_status === "in play"
                              ? matchDetails?.match_time
                              : matchDetails?.play_status}
                          </div>
                        )}
                        {matchDetails?.play_status !== "not in play"
                          ? `${matchDetails?.home_team_score} - ${matchDetails?.away_team_score}`
                          : (() => {
                              const dt = new Date(fixture.starting_at);
                              const hours = dt.getHours().toString().padStart(2, "0");
                              const minutes = dt.getMinutes().toString().padStart(2, "0");
                              return `${hours}:${minutes}`;
                            })()}
                      </div>
                      <div className="flex flex-col md:flex-row flex-1 justify-start gap-3 text-left items-center">
                        <TeamCrest team={awayTeam} />
                        <div className="text-center">{awayTeam?.name ?? awayTeam?.team_id}</div>
                      </div>
                    </div>
                    {(matchDetails?.home_team_goals || matchDetails?.away_team_goals) && (
                      <div className="flex gap-8">
                        <div className="flex flex-1 flex-col items-end">
                          {matchDetails.home_team_goals &&
                            matchDetails.home_team_goals.split(",").map((score) => (
                              <div key={score} className="flex gap-1 items-center">
                                <span>{score}'</span>
                                <Football size={12} />
                              </div>
                            ))}
                        </div>
                        <div className="min-w-10"></div>
                        <div className="flex-1">
                          {matchDetails.away_team_goals &&
                            matchDetails.away_team_goals.split(",").map((score) => (
                              <div key={score} className="flex gap-1 items-center">
                                <Football size={12} className="items-center" />
                                <span>{score}'</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}
                    {false && (
                      <div>
                        <DisplayAnything
                          data={{ matchDetails }}
                          title={""}
                          hideFunctions={false}
                          expandLevel={0}
                        />
                      </div>
                    )}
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
