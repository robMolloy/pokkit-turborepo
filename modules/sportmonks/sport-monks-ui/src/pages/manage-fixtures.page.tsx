import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { useAppSearchParams } from "@/modules/appHelpers/appSearchParams";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { DisplayFixtureCard } from "@/modules/sportMonksFixtures/DisplayFixtureCard";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import {
  DisplayLeagueSelect,
  DisplaySeasonSelect,
} from "@/modules/sportMonksLeagues/DisplayLeagueSelect";
import { bulkCreateSportMonksMatchDetailsByFixtureIdRequest } from "@/modules/sportMonksMatchDetailsByFixtureIdRequests/sportMonksMatchDetailsByFixtureIdRequestsApi";
import {
  Button,
  CardGrid,
  DisplayAnything,
  ErrorIndicator,
  MainLayout,
  SimpleHoverCard,
} from "@repo/pokkit-components";
import {
  buttonVariants,
  Checkbox,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/pokkit-shadcn";
import { ChevronDown } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const FixturesPage = () => {
  const appSearchParams = useAppSearchParams();

  const {
    sportMonksSeasonsStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
    sportMonksLeaguesStore,
    indexedSportMonksFixtures,
  } = useSportMonksData();

  const configStore = useConfigStore();

  const [selectedFixtureIds, setSelectedFixtureIds] = useState<Set<string>>(() => new Set());

  const visibleFixtureIds = useMemo(() => {
    if (appSearchParams.seasonId === undefined) return [];
    const fixtures = groupedFixturesBySeasonId?.[appSearchParams.seasonId];
    return fixtures?.map((fixture) => fixture.id) ?? [];
  }, [appSearchParams.seasonId, groupedFixturesBySeasonId]);

  useEffect(() => {
    setSelectedFixtureIds(new Set());
  }, [appSearchParams.leagueId, appSearchParams.seasonId]);

  const selectedFixtureIdsCount = selectedFixtureIds.size;
  const selectedFixtures = Array.from(selectedFixtureIds)
    .map((fixtureId) => indexedSportMonksFixtures?.[fixtureId])
    .filter((fixture) => fixture !== undefined);

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h1>Manage Fixtures</h1>
        </div>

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

          <div className="flex gap-1 items-center justify-end">
            <span className="mr-auto text-muted-foreground text-sm">
              {selectedFixtureIdsCount} fixture{selectedFixtureIdsCount === 1 ? "" : "s"} selected
            </span>
            <Button
              variant="link"
              disabled={visibleFixtureIds.length === 0}
              onClick={() => setSelectedFixtureIds(new Set(visibleFixtureIds))}
            >
              Select all
            </Button>
            <Button variant="link" onClick={() => setSelectedFixtureIds(new Set())}>
              Deselect all
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={selectedFixtureIdsCount === 0}
                className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
              >
                Bulk actions
                <ChevronDown className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                <DropdownMenuItem
                  onClick={async () => {
                    const bulkResponse = await bulkCreateSportMonksMatchDetailsByFixtureIdRequest({
                      pb,
                      fixtureIds: selectedFixtures.map((fixture) => fixture.sportmonks_fixture_id),
                    });

                    const toastFn = bulkResponse.success ? toast.success : toast.error;
                    toastFn(...createToastProps(bulkResponse.messages));

                    setSelectedFixtureIds(new Set());
                  }}
                >
                  Create match details for {selectedFixtureIdsCount} fixture
                  {selectedFixtureIdsCount === 1 ? "" : "s"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {(() => {
          if (appSearchParams.leagueId === undefined) return <div>No league selected</div>;

          if (appSearchParams.seasonId === undefined) return <div>No season selected</div>;

          const season = appSearchParams.seasonId
            ? indexedSportMonksSeasons?.[appSearchParams.seasonId]
            : undefined;
          const league = season?.sportmonks_league_id
            ? indexedSportMonksLeagues?.[season.sportmonks_league_id]
            : undefined;
          const fixtures = groupedFixturesBySeasonId?.[appSearchParams.seasonId];

          if (fixtures === undefined)
            return (
              <div>
                No fixtures found{" "}
                <Button
                  disabled={!appSearchParams.seasonId}
                  onClick={async () => {
                    const response = await createSportMonksFixturesBySeasonIdRequest({
                      pb,
                      data: { sportmonks_seasonId: appSearchParams.seasonId! }, // disabled if no appSearchParams.seasonId
                    });
                    const toastFn = response.success ? toast.success : toast.error;
                    toastFn(...createToastProps(response.messages));
                  }}
                >
                  Create Fixtures By Season Id Request{" "}
                  {appSearchParams.seasonId ? `(${appSearchParams.seasonId})` : ""}
                </Button>
              </div>
            );

          return (
            <CardGrid>
              {fixtures?.map((fixture) => {
                const matchDetail =
                  indexedSportMonksMatchDetailsByFixtureId?.[fixture.sportmonks_fixture_id];

                return (
                  <DisplayFixtureCard
                    key={fixture.id}
                    fixture={fixture}
                    league={league}
                    matchDetail={matchDetail}
                    topLeft={
                      configStore.data.isDev && (
                        <div className="p-2">
                          {(() => {
                            const messages: string[] = [];
                            if (!league) messages.push("League is missing");
                            if (!season) messages.push("Season is missing");
                            if (matchDetail === undefined)
                              messages.push("Match details are missing");

                            const hasMissingData = messages.length > 0;
                            if (!hasMissingData)
                              messages.push("League, season, and match details loaded");

                            return (
                              <ErrorIndicator
                                status={hasMissingData ? "error" : "success"}
                                messages={messages}
                              />
                            );
                          })()}
                        </div>
                      )
                    }
                    topRight={
                      <Checkbox
                        className={cn(
                          "size-8 translate-x-1/2 -translate-y-1/2 rounded-full border-2 shadow-md",
                        )}
                        checked={selectedFixtureIds.has(fixture.id)}
                        onCheckedChange={() => {
                          setSelectedFixtureIds((previous) => {
                            const next = new Set(previous);
                            if (next.has(fixture.id)) next.delete(fixture.id);
                            else next.add(fixture.id);

                            return next;
                          });
                        }}
                        aria-label={`Select ${fixture.fixture_name}`}
                        onClick={(event) => event.stopPropagation()}
                      />
                    }
                    bottomLeft={
                      configStore.data.isDev && (
                        <SimpleHoverCard trigger="Check Data">
                          <DisplayAnything
                            data={{ league, season, fixture }}
                            title={""}
                            hideFunctions
                            expandLevel={1}
                          />
                        </SimpleHoverCard>
                      )
                    }
                  />
                );
              })}
            </CardGrid>
          );
        })()}
      </div>
    </MainLayout>
  );
};

export default FixturesPage;
