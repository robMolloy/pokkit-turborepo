import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { DisplaySeasonCard } from "@/modules/sportMonksSeasons/DisplaySeasonCard";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { createSportMonksTeamsBySeasonIdRequest } from "@/modules/sportMonksTeamsBySeasonIdRequests/sportMonksTeamsBySeasonIdRequestsApi";
import { Button, DisplayAnything, MainLayout, SimpleHoverCard } from "@repo/pokkit-components";
import {
  buttonVariants,
  Checkbox,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@repo/pokkit-shadcn";
import { ChevronDown } from "lucide-react";
import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const allLeaguesSelectValue = "__all__";
const LeagueSelect = (p1: {
  value: number | undefined;
  onChange: (value: TSportMonksLeague | undefined) => void;
  leagues: TSportMonksLeague[];
}) => {
  const parsedValue = p1.value === undefined ? "__all__" : p1.value.toString();

  return (
    <Select
      value={parsedValue}
      onValueChange={(value) => {
        if (value === "__all__") return p1.onChange(undefined);

        const newLeague = p1.leagues.find((league) => league.sportmonks_leagueId === Number(value));
        p1.onChange(newLeague);
      }}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="All leagues" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="__all__">All leagues</SelectItem>
        {p1.leagues.map((league) => (
          <SelectItem key={league.id} value={league.sportmonks_leagueId.toString()}>
            {league.leagueName}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

const IndexPage = () => {
  const appNavigation = useAppNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const leagueIdString = searchParams.get("leagueId");
  const parsedLeagueId = leagueIdString === null ? Number.NaN : Number(leagueIdString);
  const selectedLeagueId = Number.isNaN(parsedLeagueId) ? undefined : parsedLeagueId;

  const {
    groupedSeasonsByLeagueId,
    indexedSportMonksLeagues,
    groupedFixturesBySeasonId,
    sportMonksSeasonsStore,
    sportMonksLeaguesStore,
  } = useSportMonksData();

  const [selectedSeasonIds, setSelectedSeasonIds] = useState<Set<number>>(() => new Set());
  const selectedSeasonsCount = Array.from(selectedSeasonIds).length;

  const configStore = useConfigStore();

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between">
          <h1>Seasons</h1>

          <Button onClick={() => createSportMonksSeasonsRequest({ pb })}>
            Create Seasons Request
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span>Filters:</span>
            <Button
              variant="link"
              onClick={() => setSearchParams({})}
              disabled={leagueIdString === null}
            >
              Clear all filters
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span>League:</span>
            <LeagueSelect
              value={selectedLeagueId}
              onChange={(newLeague) => {
                if (!newLeague) return setSearchParams({});

                setSearchParams({ leagueId: newLeague.sportmonks_leagueId.toString() });
              }}
              leagues={
                sportMonksLeaguesStore.data?.sort((leagueA, leagueB) => {
                  const leagueIdA = leagueA.sportmonks_leagueId;
                  const leagueIdB = leagueB.sportmonks_leagueId;

                  return leagueIdA < leagueIdB ? -1 : 1;
                }) ?? []
              }
            />
            <Select
              value={leagueIdString ?? allLeaguesSelectValue}
              onValueChange={(value) => {
                if (value === allLeaguesSelectValue) setSearchParams({});
                else setSearchParams({ leagueId: value });
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="All leagues" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={allLeaguesSelectValue}>All leagues</SelectItem>
                {Object.entries(groupedSeasonsByLeagueId ?? {})
                  .sort(([leagueIdAString], [leagueIdBString]) => {
                    const leagueIdA = Number(leagueIdAString);
                    const leagueIdB = Number(leagueIdBString);
                    return leagueIdA < leagueIdB ? -1 : 1;
                  })
                  .map(([leagueIdString]) => {
                    const leagueId = Number(leagueIdString);
                    const league = indexedSportMonksLeagues?.[leagueId];
                    const label = `${league?.leagueName ?? `Unknown League => ${leagueId}`} (${leagueId})`;
                    return (
                      <SelectItem key={leagueIdString} value={leagueIdString}>
                        {label}
                      </SelectItem>
                    );
                  })}
              </SelectContent>
            </Select>
          </div>

          <div className="flex  gap-1 items-center justify-end">
            <Button
              variant="link"
              onClick={() =>
                setSelectedSeasonIds(
                  new Set(
                    sportMonksSeasonsStore.data?.map((season) => season.sportmonks_season_id) ?? [],
                  ),
                )
              }
            >
              Select all
            </Button>
            <Button variant="link" onClick={() => setSelectedSeasonIds(new Set())}>
              Deselect all
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={selectedSeasonsCount === 0}
                className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}
              >
                Bulk actions
                <ChevronDown className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-56">
                <DropdownMenuItem
                  onClick={async () => {
                    const promises = Array.from(selectedSeasonIds).map(async (selectedSeasonId) => {
                      const resp = await createSportMonksFixturesBySeasonIdRequest({
                        pb,
                        data: { sportmonks_seasonId: selectedSeasonId },
                      });

                      const toastFn = resp.success ? toast.success : toast.error;
                      toastFn(...createToastProps(resp.messages));

                      return resp;
                    });

                    await Promise.all(promises);
                    setSelectedSeasonIds(new Set());
                  }}
                >
                  Create fixtures for {selectedSeasonsCount} season
                  {selectedSeasonsCount === 1 ? "" : "s"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={async () => {
                    const promises = Array.from(selectedSeasonIds).map(async (selectedSeasonId) => {
                      const resp = await createSportMonksTeamsBySeasonIdRequest({
                        pb,
                        data: { sportmonks_seasonId: selectedSeasonId },
                      });

                      const toastFn = resp.success ? toast.success : toast.error;
                      toastFn(...createToastProps(resp.messages));

                      return resp;
                    });

                    await Promise.all(promises);
                    setSelectedSeasonIds(new Set());
                  }}
                >
                  Get teams for {selectedSeasonsCount} season
                  {selectedSeasonsCount === 1 ? "" : "s"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          {Object.entries(groupedSeasonsByLeagueId ?? {}).map(([leagueIdString, seasons]) => {
            const leagueId = Number(leagueIdString);
            const isSelected = selectedLeagueId === leagueId;
            if (!isSelected && selectedLeagueId !== undefined) {
              return <React.Fragment key={leagueIdString} />;
            }

            const league = indexedSportMonksLeagues?.[leagueId];

            return (
              <div key={leagueIdString}>
                <h2>{league?.leagueName ?? `Unknown League => ${leagueId}`}</h2>
                <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center overflow-visible pt-3 pr-3">
                  {seasons.map((season) => {
                    const seasonId = season.sportmonks_season_id;
                    const seasonFixtures = groupedFixturesBySeasonId?.[seasonId];
                    return (
                      <DisplaySeasonCard
                        key={season.id}
                        league={league}
                        season={season}
                        fixtures={groupedFixturesBySeasonId?.[seasonId]}
                        onClick={() =>
                          appNavigation.navigateToFixtures({ seasonId: String(seasonId) })
                        }
                        topRight={
                          <Checkbox
                            className={cn(
                              "size-8 translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-card shadow-md",
                            )}
                            checked={selectedSeasonIds.has(seasonId)}
                            onCheckedChange={() => {
                              setSelectedSeasonIds((previous) => {
                                const next = new Set(previous);
                                if (next.has(seasonId)) next.delete(seasonId);
                                else next.add(seasonId);

                                return next;
                              });
                            }}
                            aria-label={`Select ${season.season_name}`}
                            onClick={(event) => event.stopPropagation()}
                          />
                        }
                        bottomLeft={
                          configStore.data.isDev && (
                            <SimpleHoverCard trigger="Check Data">
                              <DisplayAnything
                                data={{ league, season, seasonFixtures }}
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
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </MainLayout>
  );
};

export default IndexPage;
