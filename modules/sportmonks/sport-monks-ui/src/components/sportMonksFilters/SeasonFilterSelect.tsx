import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { TSportMonksSeason } from "@/modules/sportMonksSeasons/sportMonksSeasonsCollection";
import { Label } from "@repo/pokkit-shadcn";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@repo/pokkit-shadcn";

export const SeasonFilterSelect = (p: {
  seasons: TSportMonksSeason[];
  indexedSportMonksLeagues: Record<string, TSportMonksLeague> | undefined;
  fixtureCountBySeasonId: Record<string, number | undefined> | undefined;
  value: string | undefined;
  onValueChange: (seasonId: string) => void;
  /** When set, only seasons for this league are listed. */
  leagueId?: string;
  disabled?: boolean;
  className?: string;
}) => {
  const filteredSeasons = p.leagueId
    ? p.seasons.filter((season) => season.league_id === p.leagueId)
    : p.seasons;

  const seasonsByLeagueId = filteredSeasons.reduce<Record<string, TSportMonksSeason[]>>(
    (acc, season) => {
      (acc[season.league_id] ??= []).push(season);
      return acc;
    },
    {},
  );

  const leagueIds = Object.keys(seasonsByLeagueId).sort((a, b) =>
    parseInt(a) < parseInt(b) ? -1 : 1,
  );

  return (
    <div className={p.className}>
      <Label htmlFor="sport-monks-season-filter" className="sr-only">
        Season
      </Label>
      <Select value={p.value} onValueChange={p.onValueChange} disabled={p.disabled}>
        <SelectTrigger id="sport-monks-season-filter" className="min-w-[220px] w-full max-w-md">
          <SelectValue placeholder={p.disabled ? "Select league first" : "Select season"} />
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-72">
          {leagueIds.map((leagueId) => {
            const league = p.indexedSportMonksLeagues?.[leagueId];
            const seasons = seasonsByLeagueId[leagueId] ?? [];
            return (
              <SelectGroup key={leagueId}>
                <SelectLabel>{league?.leagueName ?? `League ${leagueId}`}</SelectLabel>
                {seasons.map((season) => {
                  const count = p.fixtureCountBySeasonId?.[season.season_id];
                  return (
                    <SelectItem key={season.season_id} value={season.season_id}>
                      {season.season_name}
                      {count != null && count > 0 ? ` (${count})` : ""}
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
};