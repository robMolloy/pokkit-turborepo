import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksFixture } from "@/modules/sportMonksFixtures/sportMonksFixturesCollection";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { TSportMonksMatchDetail } from "@/modules/sportMonksMatchDetails/sportMonksMatchDetailsCollection";
import { TSportMonksTeam } from "@/modules/sportMonksTeams/sportMonksTeamsCollection";
import { Button, DisplayAnything, ErrorIndicator, MainLayout } from "@repo/pokkit-components";
import { Football } from "lucide-react";
import { useSearchParams } from "react-router-dom";

const dateToYmd = (dt: Date) => `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;

const MatchSummary = (p: {
  fixture: TSportMonksFixture;
  matchDetails?: TSportMonksMatchDetail;
  league?: TSportMonksLeague;
  homeTeam?: TSportMonksTeam;
  awayTeam?: TSportMonksTeam;
  topLeft?: React.ReactNode;
  BottomRow?: React.ReactNode;
}) => {
  return (
    <div className="relative flex flex-col gap-2 p-2 ">
      {p.topLeft && <div className="absolute top-0 left-0 z-10">{p.topLeft}</div>}
      <div className="flex justify-center text-muted-foreground text-sm">
        {p.league?.leagueName ?? p.fixture.sportmonks_league_id}
      </div>
      <div className="flex gap-8 items-center">
        <div className="flex flex-col-reverse md:flex-row flex-1 justify-end gap-3 items-center">
          <div className="text-center">{p.homeTeam?.name ?? p.homeTeam?.team_id}</div>
          <TeamCrest team={p.homeTeam} />
        </div>
        <div className="flex flex-col min-w-8 text-center">
          {p.matchDetails?.play_status !== "not in play" && (
            <div className="text-muted-foreground text-xs">
              {p.matchDetails?.play_status === "in play"
                ? p.matchDetails?.match_time
                : p.matchDetails?.play_status}
            </div>
          )}
          {p.matchDetails?.play_status !== "not in play"
            ? `${p.matchDetails?.home_team_score} - ${p.matchDetails?.away_team_score}`
            : (() => {
                const dt = new Date(p.fixture.starting_at);
                const hours = dt.getHours().toString().padStart(2, "0");
                const minutes = dt.getMinutes().toString().padStart(2, "0");
                return `${hours}:${minutes}`;
              })()}
        </div>
        <div className="flex flex-col md:flex-row flex-1 justify-start gap-3 text-left items-center">
          <TeamCrest team={p.awayTeam} />
          <div className="text-center">{p.awayTeam?.name ?? p.awayTeam?.team_id}</div>
        </div>
      </div>
      {(p.matchDetails?.home_team_goals || p.matchDetails?.away_team_goals) && (
        <div className="flex gap-8">
          <div className="flex flex-1 flex-col items-end">
            {p.matchDetails.home_team_goals &&
              p.matchDetails.home_team_goals.split(",").map((score) => (
                <div key={score} className="flex gap-1 items-center">
                  <span>{score}'</span>
                  <Football size={12} />
                </div>
              ))}
          </div>
          <div className="min-w-10"></div>
          <div className="flex-1">
            {p.matchDetails?.away_team_goals &&
              p.matchDetails.away_team_goals.split(",").map((score) => (
                <div key={score} className="flex gap-1 items-center">
                  <Football size={12} className="items-center" />
                  <span>{score}'</span>
                </div>
              ))}
          </div>
        </div>
      )}
      {p.BottomRow && <div>{p.BottomRow}</div>}
    </div>
  );
};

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

const isSameDay = (p: { dt1: Date; dt2: Date }) =>
  p.dt1.getFullYear() === p.dt2.getFullYear() &&
  p.dt1.getMonth() === p.dt2.getMonth() &&
  p.dt1.getDate() === p.dt2.getDate();

const TodaysFixturesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedDate = searchParams.get("date");

  const todayDt = new Date();
  const parsedDate = new Date(selectedDate ?? "");

  const dt = isNaN(parsedDate.valueOf()) ? todayDt : parsedDate;
  const dtString = dt.toISOString().split("T")[0]!;

  const {
    sportMonksFixturesStore,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
    indexedSportMonksTeamsByTeamId,
  } = useSportMonksData();

  const configStore = useConfigStore();

  const fixturesData = sportMonksFixturesStore.data;
  const fixturesOnDate = !fixturesData
    ? fixturesData
    : fixturesData.filter((fixture) => fixture.starting_at.startsWith(dtString));

  return (
    <MainLayout>
      <div className="flex flex-col gap-4 max-w-3xl mx-auto">
        <h1>fixtures for {selectedDate}</h1>
        <div className="flex gap-2">
          {(() => {
            const dtCopy = new Date(dt);
            const previousDt = new Date(dtCopy.setDate(dtCopy.getDate() - 1));
            const isPreviousDaySameAsToday = isSameDay({ dt1: previousDt, dt2: todayDt });
            return (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchParams({
                    date: isPreviousDaySameAsToday ? "today" : dateToYmd(previousDt),
                  });
                }}
              >
                Previous day
              </Button>
            );
          })()}
          <Button
            variant="outline"
            onClick={() => {
              setSearchParams({ date: dateToYmd(new Date()) });
            }}
          >
            Today
          </Button>
          {(() => {
            const dtCopy = new Date(dt);
            const nextDt = new Date(dtCopy.setDate(dtCopy.getDate() + 1));
            const isNextDaySameAsToday = isSameDay({ dt1: nextDt, dt2: todayDt });
            return (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchParams({ date: isNextDaySameAsToday ? "today" : dateToYmd(nextDt) });
                }}
              >
                Next day
              </Button>
            );
          })()}
        </div>
        {fixturesOnDate === undefined ? (
          <p>Loading fixtures…</p>
        ) : fixturesOnDate === null ? (
          <p>Fixtures could not be loaded.</p>
        ) : fixturesOnDate.length === 0 ? (
          <p>No fixtures in the store scheduled for today.</p>
        ) : (
          <>
            <p className="text-muted-foreground">
              {fixturesOnDate.length} fixture{fixturesOnDate.length === 1 ? "" : "s"}
            </p>
            <div className="divide-y rounded-md border">
              {fixturesOnDate.map((fixture) => {
                const season = indexedSportMonksSeasons?.[fixture.sportmonks_season_id];
                const league =
                  season?.sportmonks_league_id !== undefined
                    ? indexedSportMonksLeagues?.[season.sportmonks_league_id]
                    : undefined;
                const matchDetails =
                  indexedSportMonksMatchDetailsByFixtureId?.[fixture.sportmonks_fixture_id];
                const homeTeam = matchDetails?.home_team_id
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.home_team_id]
                  : undefined;
                const awayTeam = matchDetails?.away_team_id
                  ? indexedSportMonksTeamsByTeamId?.[matchDetails.away_team_id]
                  : undefined;

                return (
                  <MatchSummary
                    key={fixture.sportmonks_fixture_id}
                    fixture={fixture}
                    matchDetails={matchDetails}
                    league={league}
                    homeTeam={homeTeam}
                    awayTeam={awayTeam}
                    topLeft={
                      configStore.data.isDev && (
                        <div className="p-2">
                          {(() => {
                            const messages: string[] = [];
                            if (!league) messages.push("League is missing");
                            if (!season) messages.push("Season is missing");
                            if (matchDetails === undefined)
                              messages.push("Match details are missing");
                            const hasMissingData = messages.length > 0;
                            if (!hasMissingData) {
                              messages.push("League, season, and match details loaded");
                            }
                            return (
                              <ErrorIndicator
                                status={hasMissingData ? "error" : "success"}
                                messages={messages}
                              />
                            );
                          })()}
                        </div>
                      )
                    }
                    BottomRow={
                      configStore.data.isDev && (
                        <div>
                          <DisplayAnything
                            data={{ matchDetails, fixture, season, league, homeTeam, awayTeam }}
                            title={""}
                            hideFunctions={false}
                            expandLevel={0}
                          />
                        </div>
                      )
                    }
                  />
                );
              })}
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default TodaysFixturesPage;
