import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/pokkit-shadcn";
import { TSportMonksFixture } from "../sportMonksFixtures/sportMonksFixturesCollection";
import { TSportMonksSeason } from "../sportMonksSeasons/sportMonksSeasonsCollection";

const undefinedValue = "__undefined__";
export const DisplayFixtureSelect = (p1: {
  value: number | undefined;
  onChange: (value: TSportMonksFixture | undefined) => void;
  fixtures: TSportMonksFixture[];
  placeholder: string;
  undefinedLabel: string;
}) => {
  const parsedValue = p1.value === undefined ? undefinedValue : p1.value.toString();

  return (
    <Select
      value={parsedValue}
      onValueChange={(value) => {
        if (value === undefinedValue) return p1.onChange(undefined);

        const newFixture = p1.fixtures.find(
          (fixture) => fixture.sportmonks_fixture_id === Number(value),
        );
        p1.onChange(newFixture);
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={p1.placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={undefinedValue}>{p1.undefinedLabel}</SelectItem>
        {p1.fixtures.map((fixture) => (
          <SelectItem key={fixture.id} value={fixture.sportmonks_fixture_id.toString()}>
            {fixture.fixture_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export const DisplaySeasonSelect = (p1: {
  value: number | undefined;
  onChange: (value: TSportMonksSeason | undefined) => void;
  seasons: TSportMonksSeason[];
  placeholder: string;
  undefinedLabel: string;
}) => {
  const parsedValue = p1.value === undefined ? undefinedValue : p1.value.toString();

  return (
    <Select
      value={parsedValue}
      onValueChange={(value) => {
        if (value === undefinedValue) return p1.onChange(undefined);

        const newSeason = p1.seasons.find(
          (season) => season.sportmonks_season_id === Number(value),
        );
        p1.onChange(newSeason);
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={p1.placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={undefinedValue}>{p1.undefinedLabel}</SelectItem>
        {p1.seasons.map((season) => (
          <SelectItem key={season.id} value={season.sportmonks_season_id.toString()}>
            {season.season_name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export const DisplayLeagueSelect = (p1: {
  value: number | undefined;
  onChange: (value: TSportMonksLeague | undefined) => void;
  leagues: TSportMonksLeague[];
  placeholder: string;
  undefinedLabel: string;
}) => {
  const parsedValue = p1.value === undefined ? undefinedValue : p1.value.toString();

  return (
    <Select
      value={parsedValue}
      onValueChange={(value) => {
        if (value === undefinedValue) return p1.onChange(undefined);

        const newLeague = p1.leagues.find((league) => league.sportmonks_leagueId === Number(value));
        p1.onChange(newLeague);
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder={p1.placeholder} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={undefinedValue}>{p1.undefinedLabel}</SelectItem>
        {p1.leagues.map((league) => (
          <SelectItem key={league.id} value={league.sportmonks_leagueId.toString()}>
            {league.leagueName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
