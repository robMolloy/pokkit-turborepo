import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/pokkit-shadcn";

const allLeaguesSelectValue = "__all__";

export type SportMonksLeagueSelectLeague = Pick<
  TSportMonksLeague,
  "sportmonks_leagueId" | "leagueName"
>;

const leagueSelectLabel = (league: SportMonksLeagueSelectLeague) =>
  `${league.leagueName} (${league.sportmonks_leagueId})`;

export const SportMonksLeagueSelect = (p: {
  /** Leagues as select options, in display order (not re-sorted). */
  leagues: SportMonksLeagueSelectLeague[];
  /**
   * Selected SportMonks league id, or `undefined` for “All leagues”.
   * Prefer this over passing a league entity: URL/filter state is id-based, and
   * “all” is not a league row.
   */
  value: number | undefined;
  onValueChange: (sportmonksLeagueId: number | undefined) => void;
  triggerClassName?: string;
}) => {
  const leagueIds = new Set(p.leagues.map((league) => league.sportmonks_leagueId));
  const radixValue =
    p.value !== undefined && leagueIds.has(p.value)
      ? String(p.value)
      : allLeaguesSelectValue;

  return (
    <Select
      value={radixValue}
      onValueChange={(value) => {
        if (value === allLeaguesSelectValue) p.onValueChange(undefined);
        else p.onValueChange(Number(value));
      }}
    >
      <SelectTrigger
        className={p.triggerClassName ?? "w-[min(100%,28rem)]"}
        aria-label="League filter"
      >
        <SelectValue placeholder="All leagues" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={allLeaguesSelectValue}>All leagues</SelectItem>
        {p.leagues.map((league) => (
          <SelectItem key={league.sportmonks_leagueId} value={String(league.sportmonks_leagueId)}>
            {leagueSelectLabel(league)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};