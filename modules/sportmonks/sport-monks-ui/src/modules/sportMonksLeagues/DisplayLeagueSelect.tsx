import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@repo/pokkit-shadcn";

const allLeaguesSelectValue = "__all__";
export const DisplayLeagueSelect = (p1: {
  value: number | undefined;
  onChange: (value: TSportMonksLeague | undefined) => void;
  leagues: TSportMonksLeague[];
}) => {
  const parsedValue = p1.value === undefined ? allLeaguesSelectValue : p1.value.toString();

  return (
    <Select
      value={parsedValue}
      onValueChange={(value) => {
        if (value === allLeaguesSelectValue) return p1.onChange(undefined);

        const newLeague = p1.leagues.find((league) => league.sportmonks_leagueId === Number(value));
        p1.onChange(newLeague);
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="All leagues" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={allLeaguesSelectValue}>All leagues</SelectItem>
        {p1.leagues.map((league) => (
          <SelectItem key={league.id} value={league.sportmonks_leagueId.toString()}>
            {league.leagueName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
