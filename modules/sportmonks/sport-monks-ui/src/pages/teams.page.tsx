import { useSportMonksTeamsStore } from "@/modules/sportMonksTeams/sportMonksTeamsStore";
import { MainLayout } from "@repo/pokkit-components";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

const TeamsPage = () => {
  const sportMonksTeamsStore = useSportMonksTeamsStore();
  const teams = sportMonksTeamsStore.data;

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <h1>Teams</h1>
        {teams === undefined ? (
          <p>Loading teams…</p>
        ) : teams === null ? (
          <p>Teams could not be loaded.</p>
        ) : teams.length === 0 ? (
          <p>No teams in the store yet.</p>
        ) : (
          <>
            <p className="text-muted-foreground">{teams.length} team(s)</p>
            <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
              {teams.map((team) => (
                <Card key={team.id}>
                  <CardHeader>
                    <CardTitle className="text-base">{team.name}</CardTitle>
                    <p className="text-muted-foreground text-sm">ID: {team.team_id}</p>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    {team.teamImageUrl ? (
                      <div className="bg-white rounded-sm p-2">
                        <img src={team.teamImageUrl} alt={team.name} />
                      </div>
                    ) : null}
                    <p className="text-muted-foreground text-xs break-all">
                      {team.teamImageUrl || "No team image URL"}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default TeamsPage;