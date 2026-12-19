import { TSportMonksFixture } from "./sportMonksFixturesCollection";
import { TSportMonksTeam } from "../sportMonksTeams/sportMonksTeamsCollection";

export const parseFixtureNameIntoHomeAndAway = (
  fixtureName: string,
): { homeName: string; awayName: string } | undefined => {
  const match = fixtureName.match(/^(.+?)\s+vs\s+(.+)$/i);
  if (!match?.[1] || !match[2]) return undefined;
  return { homeName: match[1].trim(), awayName: match[2].trim() };
};

export const resolveHomeAndAwayTeamsForFixture = (p: {
  fixture: TSportMonksFixture;
  indexedSportMonksTeams: Record<string, TSportMonksTeam> | undefined;
  indexedSportMonksTeamsByName: Record<string, TSportMonksTeam> | undefined;
}): { home: TSportMonksTeam | undefined; away: TSportMonksTeam | undefined } => {
  const { fixture, indexedSportMonksTeams, indexedSportMonksTeamsByName } = p;

  const homeFromId =
    fixture.home_team_id && indexedSportMonksTeams
      ? indexedSportMonksTeams[fixture.home_team_id]
      : undefined;
  const awayFromId =
    fixture.away_team_id && indexedSportMonksTeams
      ? indexedSportMonksTeams[fixture.away_team_id]
      : undefined;

  if (homeFromId && awayFromId) {
    return { home: homeFromId, away: awayFromId };
  }

  const parsed = parseFixtureNameIntoHomeAndAway(fixture.fixture_name);
  if (!parsed || !indexedSportMonksTeamsByName) {
    return { home: homeFromId, away: awayFromId };
  }

  return {
    home: homeFromId ?? indexedSportMonksTeamsByName[parsed.homeName],
    away: awayFromId ?? indexedSportMonksTeamsByName[parsed.awayName],
  };
};

const FixtureTeamCrest = (p: { team: TSportMonksTeam | undefined; side: "home" | "away" }) => {
  const { team, side } = p;
  if (!team?.teamImageUrl) {
    return <span className="inline-block size-8 shrink-0" aria-hidden />;
  }

  return (
    <img
      src={team.teamImageUrl}
      alt=""
      className="size-8 shrink-0 object-contain"
      title={team.name}
      aria-label={side === "home" ? `Home: ${team.name}` : `Away: ${team.name}`}
    />
  );
};

export const FixtureTeamMatchupRow = (p: {
  fixture: TSportMonksFixture;
  indexedSportMonksTeams: Record<string, TSportMonksTeam> | undefined;
  indexedSportMonksTeamsByName: Record<string, TSportMonksTeam> | undefined;
}) => {
  const { home, away } = resolveHomeAndAwayTeamsForFixture(p);
  const parsed = parseFixtureNameIntoHomeAndAway(p.fixture.fixture_name);
  const homeLabel = home?.name ?? parsed?.homeName;
  const awayLabel = away?.name ?? parsed?.awayName;

  if (!homeLabel && !awayLabel) {
    return <div className="font-medium">{p.fixture.fixture_name}</div>;
  }

  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
      <FixtureTeamCrest team={home} side="home" />
      <span className="min-w-0">{homeLabel ?? "—"}</span>
      <span className="text-muted-foreground text-sm font-normal">vs</span>
      <span className="min-w-0">{awayLabel ?? "—"}</span>
      <FixtureTeamCrest team={away} side="away" />
    </div>
  );
};