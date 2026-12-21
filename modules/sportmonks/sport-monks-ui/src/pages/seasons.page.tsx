import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { DisplaySeasonCard } from "@/modules/sportMonksSeasons/DisplaySeasonCard";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { createSportMonksTeamsBySeasonIdRequest } from "@/modules/sportMonksTeamsBySeasonIdRequests/sportMonksTeamsBySeasonIdRequestsApi";
import { Button, DisplayAnything, MainLayout } from "@repo/pokkit-components";
import {
  buttonVariants,
  Checkbox,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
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

const IndexPage = () => {
  const appNavigation = useAppNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLeagueId = searchParams.get("leagueId") ?? undefined;

  const {
    groupedSeasonsByLeagueId,
    indexedSportMonksLeagues,
    groupedFixturesBySeasonId,
    sportMonksSeasonsStore,
    sportMonksConfigStore,
  } = useSportMonksData();

  const showDevData = sportMonksConfigStore.data.isDev;

  const [selectedSeasonIds, setSelectedSeasonIds] = useState<Set<string>>(() => new Set());
  const selectedSeasonsCount = Array.from(selectedSeasonIds).length;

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
            <Button variant="link" onClick={() => setSearchParams({})} disabled={!selectedLeagueId}>
              Clear all filters
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span>League:</span>
            <Select
              value={selectedLeagueId ?? allLeaguesSelectValue}
              onValueChange={(value) => {
                if (value === allLeaguesSelectValue) setSearchParams({});
                else setSearchParams({ leagueId: value });
              }}
            >
              <SelectTrigger className="w-[min(100%,28rem)]">
                <SelectValue placeholder="All leagues" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={allLeaguesSelectValue}>All leagues</SelectItem>
                {Object.entries(groupedSeasonsByLeagueId ?? {})
                  .sort(([leagueIdA], [leagueIdB]) =>
                    parseInt(leagueIdA) < parseInt(leagueIdB) ? -1 : 1,
                  )
                  .map(([leagueId]) => {
                    const league = indexedSportMonksLeagues?.[leagueId];
                    const label = `${league?.leagueName ?? `Unknown League => ${leagueId}`} (${leagueId})`;
                    return (
                      <SelectItem key={leagueId} value={leagueId}>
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
                  new Set(sportMonksSeasonsStore.data?.map((season) => season.season_id) ?? []),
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
          {Object.entries(groupedSeasonsByLeagueId ?? {}).map(([leagueId, seasons]) => {
            const isSelected = selectedLeagueId === leagueId;
            if (!isSelected && selectedLeagueId) return <React.Fragment key={leagueId} />;

            const league = indexedSportMonksLeagues?.[leagueId];

            return (
              <div key={leagueId}>
                <h2>{league?.leagueName ?? `Unknown League => ${leagueId}`}</h2>
                <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center overflow-visible pt-3 pr-3">
                  {seasons.map((season) => {
                    const seasonFixtures = groupedFixturesBySeasonId?.[season.season_id];
                    return (
                      <DisplaySeasonCard
                        key={season.id}
                        league={league}
                        season={season}
                        fixtures={groupedFixturesBySeasonId?.[season.season_id]}
                        onClick={() =>
                          appNavigation.navigateToFixtures({ seasonId: season.season_id })
                        }
                        topRight={
                          <Checkbox
                            className={cn(
                              "size-8 translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-card shadow-md",
                            )}
                            checked={selectedSeasonIds.has(season.season_id)}
                            onCheckedChange={() => {
                              setSelectedSeasonIds((previous) => {
                                const next = new Set(previous);
                                if (next.has(season.season_id)) next.delete(season.season_id);
                                else next.add(season.season_id);

                                return next;
                              });
                            }}
                            aria-label={`Select ${season.season_name}`}
                            onClick={(event) => event.stopPropagation()}
                          />
                        }
                        bottomLeft={
                          showDevData ? (
                            <HoverCard openDelay={10}>
                              <HoverCardTrigger>Check Data</HoverCardTrigger>
                              <HoverCardContent
                                side="bottom"
                                avoidCollisions={false}
                                onClick={(event) => event.stopPropagation()}
                                className="w-96"
                              >
                                <div className="max-h-96 overflow-y-scroll ">
                                  <DisplayAnything
                                    data={{ league, season, seasonFixtures }}
                                    title={""}
                                    hideFunctions
                                    expandLevel={1}
                                  />
                                </div>
                              </HoverCardContent>
                            </HoverCard>
                          ) : undefined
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
