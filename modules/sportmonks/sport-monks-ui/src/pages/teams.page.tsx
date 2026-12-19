import { useSportMonksTeamsStore } from "@/modules/sportMonksTeams/sportMonksTeamsStore";
import { DisplayAnything, MainLayout } from "@repo/pokkit-components";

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
            <DisplayAnything title="" data={teams} hideFunctions={true} expandLevel={1} />
          </>
        )}
      </div>
    </MainLayout>
  );
};

export default TeamsPage;