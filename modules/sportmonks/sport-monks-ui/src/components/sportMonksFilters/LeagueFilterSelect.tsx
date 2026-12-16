import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { Label } from "@repo/pokkit-shadcn";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/pokkit-shadcn";

export const LeagueFilterSelect = (p: {
  leagueIds: string[];
  indexedSportMonksLeagues: Record<string, TSportMonksLeague> | undefined;
  value: string | undefined;
  onValueChange: (leagueId: string) => void;
  className?: string;
}) => {
  return (
    <div className={p.className}>
      <Label htmlFor="sport-monks-league-filter" className="sr-only">
        League
      </Label>
      <Select value={p.value} onValueChange={p.onValueChange}>
        <SelectTrigger id="sport-monks-league-filter" className="min-w-[220px] w-full max-w-md">
          <SelectValue placeholder="Select league" />
        </SelectTrigger>
        <SelectContent position="popper" className="max-h-72">
          {p.leagueIds.map((leagueId) => {
            const league = p.indexedSportMonksLeagues?.[leagueId];
            return (
              <SelectItem key={leagueId} value={leagueId}>
                {league?.leagueName ?? `Unknown league (${leagueId})`}
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>
    </div>
  );
};