import { useAppSearchParams } from "@/modules/appHelpers/appSearchParams";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import {
  DisplayLeagueSelect,
  DisplaySeasonSelect,
} from "@/modules/sportMonksLeagues/DisplayLeagueSelect";
import { Button } from "@repo/pokkit-components";

export const LeagueSeasonFilters = () => {
  const appSearchParams = useAppSearchParams();
  const { sportMonksLeaguesStore, sportMonksSeasonsStore } = useSportMonksData();

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2 items-center">
        <span>Season filters:</span>

        <Button
          variant="link"
          onClick={() => appSearchParams.clearParams()}
          disabled={!appSearchParams.seasonId}
        >
          Clear all filters
        </Button>
      </div>

      <div>
        <span>League:</span>
        <DisplayLeagueSelect
          placeholder="Select a league"
          undefinedLabel="Select a league"
          value={appSearchParams.leagueId}
          onChange={(newLeague) =>
            appSearchParams.setSearchParams({ leagueId: newLeague?.sportmonks_leagueId })
          }
          leagues={sportMonksLeaguesStore.data ?? []}
        />
        <span>Season:</span>
        <DisplaySeasonSelect
          placeholder="Select a season"
          undefinedLabel="Select a season"
          value={appSearchParams.seasonId}
          onChange={(newSeason) => appSearchParams.setSeasonId(newSeason?.sportmonks_season_id)}
          seasons={(sportMonksSeasonsStore.data ?? [])
            ?.filter((season) => season.sportmonks_league_id === appSearchParams.leagueId)
            .sort((a, b) => (a.starting_at > b.starting_at ? -1 : 1))}
        />
      </div>
    </div>
  );
};