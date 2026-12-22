import { useSportMonksStandingsStore } from "@/modules/sportMonksStandings/sportMonksStandingsStore";
import { useSportMonksTeamsStore } from "@/modules/sportMonksTeams/sportMonksTeamsStore";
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

const StandingsPage = () => {
  const standings = useSportMonksStandingsStore((s) => s.data);
  const teams = useSportMonksTeamsStore((s) => s.data);

  const teamNameByParticipantId = useMemo(() => {
    const map = new Map<number, string>();
    for (const team of teams ?? []) {
      const participantId = Number(team.team_id);
      if (!Number.isNaN(participantId)) {
        map.set(participantId, team.name);
      }
    }
    return map;
  }, [teams]);

  const leagueStandings = useMemo(() => {
    if (!standings) return standings;
    return [...standings]
      .filter((row) => row.sportmonks_league_id === LEAGUE_ID)
      .sort((a, b) => {
        if (a.sportmonks_season_id !== b.sportmonks_season_id) {
          return b.sportmonks_season_id - a.sportmonks_season_id;
        }
        return a.position - b.position;
      });
  }, [standings]);

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <h1>Standings</h1>
        <p className="text-muted-foreground">League ID {LEAGUE_ID}</p>

        {leagueStandings === undefined ? (
          <p>Loading standings…</p>
        ) : leagueStandings === null ? (
          <p>Standings could not be loaded.</p>
        ) : leagueStandings.length === 0 ? (
          <p>No standings for league {LEAGUE_ID} in the store yet.</p>
        ) : (
          <>
            <p className="text-muted-foreground">{leagueStandings.length} row(s)</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Pos</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead className="w-24 text-right">Points</TableHead>
                  <TableHead className="w-32 text-right">Participant ID</TableHead>
                  <TableHead className="w-32 text-right">Season ID</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leagueStandings.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.position}</TableCell>
                    <TableCell>
                      {teamNameByParticipantId.get(row.sportmonks_participant_id) ??
                        `Participant ${row.sportmonks_participant_id}`}
                    </TableCell>
                    <TableCell className="text-right">{row.points}</TableCell>
                    <TableCell className="text-right">{row.sportmonks_participant_id}</TableCell>
                    <TableCell className="text-right">{row.sportmonks_season_id}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default StandingsPage;