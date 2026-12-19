import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { MainLayout } from "@repo/pokkit-components";
import { useMemo } from "react";

const padUtcDateTimePart = (value: number, length = 2) => String(value).padStart(length, "0");

const formatUtcDateTimeString = (date: Date) => {
  const year = date.getUTCFullYear();
  const month = padUtcDateTimePart(date.getUTCMonth() + 1);
  const day = padUtcDateTimePart(date.getUTCDate());
  const hours = padUtcDateTimePart(date.getUTCHours());
  const minutes = padUtcDateTimePart(date.getUTCMinutes());
  const seconds = padUtcDateTimePart(date.getUTCSeconds());
  const milliseconds = padUtcDateTimePart(date.getUTCMilliseconds(), 3);

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${milliseconds}Z`;
};

const getTodayDateTimeRange = () => {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);

  return {
    start: formatUtcDateTimeString(startOfToday),
    end: formatUtcDateTimeString(endOfToday),
  };
};

const formatFixtureKickoffTime = (startingAt: string) => {
  const date = new Date(startingAt);
  if (Number.isNaN(date.getTime())) return startingAt;
  return date.toLocaleTimeString(undefined, { timeStyle: "short" });
};

const TodaysFixturesPage = () => {
  const todayRange = useMemo(() => getTodayDateTimeRange(), []);
  const todayLabel = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    return startOfToday.toLocaleDateString(undefined, { weekday: "long", dateStyle: "long" });
  }, []);

  const {
    sportMonksFixturesStore,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
  } = useSportMonksData();

  const todaysFixtures = useMemo(() => {
    if (!sportMonksFixturesStore.data) return sportMonksFixturesStore.data;

    const { start, end } = todayRange;

    return sportMonksFixturesStore.data
      .filter((fixture) => {
        if (!fixture.starting_at) return false;
        return fixture.starting_at >= start && fixture.starting_at < end;
      })
      .sort((a, b) => {
        const aStartingAt = a.starting_at ?? "";
        const bStartingAt = b.starting_at ?? "";
        if (aStartingAt !== bStartingAt) return aStartingAt.localeCompare(bStartingAt);
        return a.fixture_name.localeCompare(b.fixture_name);
      });
  }, [sportMonksFixturesStore.data, todayRange]);

  return (
    <MainLayout>
      <div className="flex flex-col gap-4 max-w-3xl">
        <div>
          <h1>Today&apos;s fixtures</h1>
          <p className="text-muted-foreground">{todayLabel}</p>
        </div>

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
                    <div className="shrink-0 font-medium tabular-nums sm:w-20">
                      {fixture.starting_at
                        ? formatFixtureKickoffTime(fixture.starting_at)
                        : "—"}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium">{fixture.fixture_name}</div>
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