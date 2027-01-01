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
import React, { useState } from "react";
import { toast } from "sonner";

const FixturesPage = () => {
  const appSearchParams = useAppSearchParams();

  const {
    sportMonksSeasonsStore,
    sportMonksFixturesStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
    sportMonksLeaguesStore,
    indexedSportMonksFixtures,
  } = useSportMonksData();

  const configStore = useConfigStore();

  const [selectedFixtureIds, setSelectedFixtureIds] = useState<Set<string>>(() => new Set());
  const selectedFixtureIdsCount = Array.from(selectedFixtureIds).length;
  const selectedFixtures = Array.from(selectedFixtureIds)
    .map((fixtureId) => indexedSportMonksFixtures?.[fixtureId])
    .filter((fixture) => fixture !== undefined);

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h1>Fixtures</h1>

          <Button
            disabled={!appSearchParams.seasonId}
            onClick={() => {
              createSportMonksFixturesBySeasonIdRequest({
                pb,
                data: { sportmonks_seasonId: appSearchParams.seasonId! }, // disabled if no appSearchParams.seasonId
              });
            }}
          >
            Create Fixtures By Season Id Request{" "}
            {appSearchParams.seasonId ? `(${appSearchParams.seasonId})` : ""}
          </Button>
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
              value={appSearchParams.leagueId}
              onChange={(newLeague) =>
                appSearchParams.setSearchParams({ leagueId: newLeague?.sportmonks_leagueId })
              }
              leagues={sportMonksLeaguesStore.data ?? []}
            />
            <span>Season:</span>
            <DisplaySeasonSelect
              value={appSearchParams.seasonId}
              onChange={(newSeason) => appSearchParams.setSeasonId(newSeason?.sportmonks_season_id)}
              seasons={(sportMonksSeasonsStore.data ?? [])
                ?.filter((season) => season.sportmonks_league_id === appSearchParams.leagueId)
                .sort((a, b) => (a.sportmonks_season_id > b.sportmonks_season_id ? -1 : 1))}
            />
          </div>

          <div className="flex gap-1 items-center justify-end">
            <Button
              variant="link"
              onClick={() =>
                setSelectedFixtureIds(
                  new Set(sportMonksFixturesStore.data?.map((fixture) => fixture.id) ?? []),
                )
              }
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

        {Object.entries(groupedFixturesBySeasonId ?? {}).map(([seasonIdString, fixtures]) => {
          const seasonId = Number(seasonIdString);
          const isSeasonSelected = appSearchParams.seasonId === seasonId;
          if (!isSeasonSelected && appSearchParams.seasonId !== undefined) {
            return <React.Fragment key={seasonIdString} />;
          }

          const season = indexedSportMonksSeasons?.[seasonId];
          const league =
            season?.sportmonks_league_id !== undefined
              ? indexedSportMonksLeagues?.[season.sportmonks_league_id]
              : undefined;

          return (
            <div key={seasonIdString}>
              <h2>
                {league?.leagueName}: {season?.season_name}
              </h2>
              <CardGrid>
                {fixtures.map((fixture) => {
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
                              if (!hasMissingData) {
                                messages.push("League, season, and match details loaded");
                              }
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
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
};

export default FixturesPage;
