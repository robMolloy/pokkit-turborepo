import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { useSportMonksStandingsStore } from "@/modules/sportMonksStandings/sportMonksStandingsStore";
import { MainLayout } from "@repo/pokkit-components";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@repo/pokkit-shadcn";
import { useMemo } from "react";

const LEAGUE_ID = 8;
const SEASON_ID = 28083;

const StandingsPage = () => {
  const standings = useSportMonksStandingsStore((s) => s.data);
  const { indexedSportMonksTeamsByParticipantId } = useSportMonksData();

  const filteredStandings = useMemo(() => {
    if (!standings) return standings;
    return [...standings]
      .filter(
        (row) =>
          row.sportmonks_league_id === LEAGUE_ID && row.sportmonks_season_id === SEASON_ID,
      )
      .sort((a, b) => a.position - b.position);
  }, [standings]);

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <h1>Standings</h1>
        <p className="text-muted-foreground">
          League ID {LEAGUE_ID} · Season ID {SEASON_ID}
        </p>

        {filteredStandings === undefined ? (
          <p>Loading standings…</p>
        ) : filteredStandings === null ? (
          <p>Standings could not be loaded.</p>
        ) : filteredStandings.length === 0 ? (
          <p>
            No standings for league {LEAGUE_ID}, season {SEASON_ID} in the store yet.
          </p>
        ) : (
          <>
            <p className="text-muted-foreground">{filteredStandings.length} row(s)</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Pos</TableHead>
                  <TableHead>Participant</TableHead>
                  <TableHead className="w-24 text-right">Points</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStandings.map((row) => {
                  const participant =
                    indexedSportMonksTeamsByParticipantId?.[row.sportmonks_participant_id];
                  const participantName =
                    participant?.name ?? `Participant ${row.sportmonks_participant_id}`;

                  return (
                    <TableRow key={row.id}>
                      <TableCell>{row.position}</TableCell>
                      <TableCell>{participantName}</TableCell>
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