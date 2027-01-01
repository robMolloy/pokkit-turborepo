import { useAppSearchParams } from "@/modules/appHelpers/appSearchParams";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import {
  DisplayLeagueSelect,
  DisplaySeasonSelect,
} from "@/modules/sportMonksLeagues/DisplayLeagueSelect";
import { useSportMonksStandingsStore } from "@/modules/sportMonksStandings/sportMonksStandingsStore";
import { Button, MainLayout } from "@repo/pokkit-components";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@repo/pokkit-shadcn";
import { useMemo } from "react";

const StandingsPage = () => {
  const appSearchParams = useAppSearchParams();
  const standings = useSportMonksStandingsStore((s) => s.data);
  const { indexedSportMonksTeamsById, sportMonksLeaguesStore, sportMonksSeasonsStore } =
    useSportMonksData();

  const filteredStandings = useMemo(() => {
    if (
      !standings ||
      appSearchParams.leagueId === undefined ||
      appSearchParams.seasonId === undefined
    ) {
      return undefined;
    }
    return [...standings]
      .filter(
        (row) =>
          row.sportmonks_league_id === appSearchParams.leagueId &&
          row.sportmonks_season_id === appSearchParams.seasonId,
      )
      .sort((a, b) => a.position - b.position);
  }, [standings, appSearchParams.leagueId, appSearchParams.seasonId]);

  const isLoading = standings === undefined || indexedSportMonksTeamsById === undefined;

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <h1>Standings</h1>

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

        {(() => {
          if (appSearchParams.leagueId === undefined) return <div>No league selected</div>;

          if (appSearchParams.seasonId === undefined) return <div>No season selected</div>;

          if (isLoading) return <p>Loading standings…</p>;

          if (standings === null) return <p>Standings could not be loaded.</p>;

          if (filteredStandings!.length === 0) {
            return (
              <p>
                No standings for league {appSearchParams.leagueId}, season {appSearchParams.seasonId}{" "}
                in the store yet.
              </p>
            );
          }

          return (
            <>
              <p className="text-muted-foreground">{filteredStandings!.length} row(s)</p>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-16">Pos</TableHead>
                    <TableHead>Participant</TableHead>
                    <TableHead className="w-24 text-right">Points</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStandings!.map((row) => {
                    const participantIdKey = String(row.sportmonks_participant_id);
                    const team = indexedSportMonksTeamsById?.[participantIdKey];

                    return (
                      <TableRow key={row.id}>
                        <TableCell>{row.position}</TableCell>
                        <TableCell>{team?.name ?? "—"}</TableCell>
                        <TableCell className="text-right">{row.points}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </>
          );
        })()}
      </div>
    </MainLayout>
  );
};

export default StandingsPage;