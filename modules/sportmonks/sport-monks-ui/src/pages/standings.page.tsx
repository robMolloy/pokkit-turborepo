import { LeagueSeasonFilters } from "@/modules/appHelpers/LeagueSeasonFilters";
import { useAppSearchParams } from "@/modules/appHelpers/appSearchParams";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { useSportMonksStandingsStore } from "@/modules/sportMonksStandings/sportMonksStandingsStore";
import { MainLayout } from "@repo/pokkit-components";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@repo/pokkit-shadcn";
import { useMemo } from "react";

const StandingsPage = () => {
  const appSearchParams = useAppSearchParams();
  const standings = useSportMonksStandingsStore((s) => s.data);
  const { indexedSportMonksTeamsById } = useSportMonksData();

  const leagueId = appSearchParams.leagueId;
  const seasonId = appSearchParams.seasonId;

  const filteredStandings = useMemo(() => {
    if (!standings || leagueId === undefined || seasonId === undefined) return undefined;
    return [...standings]
      .filter(
        (row) => row.sportmonks_league_id === leagueId && row.sportmonks_season_id === seasonId,
      )
      .sort((a, b) => a.position - b.position);
  }, [standings, leagueId, seasonId]);

  const isLoading = standings === undefined || indexedSportMonksTeamsById === undefined;

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <h1>Standings</h1>

        <LeagueSeasonFilters />

        {leagueId === undefined ? (
          <div>No league selected</div>
        ) : seasonId === undefined ? (
          <div>No season selected</div>
        ) : isLoading ? (
          <p>Loading standings…</p>
        ) : standings === null ? (
          <p>Standings could not be loaded.</p>
        ) : filteredStandings!.length === 0 ? (
          <p>
            No standings for league {leagueId}, season {seasonId} in the store yet.
          </p>
        ) : (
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
        )}
      </div>
    </MainLayout>
  );
};

export default StandingsPage;