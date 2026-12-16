import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import {
  groupFixturesBySeasonId,
  useSportMonksFixturesStore,
} from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import {
  indexSportMonksLeagues,
  useSportMonksLeaguesStore,
} from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import {
  groupSeasonsByLeagueId,
  useSportMonksSeasonsStore,
} from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import { Button, MainLayout } from "@repo/pokkit-components";
import {
  buttonVariants,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/pokkit-shadcn";
import { ChevronDown } from "lucide-react";
import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const IndexPage = () => {
  const appNavigation = useAppNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLeagueId = searchParams.get("leagueId") ?? undefined;

  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();

  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  const sportMonksFixturesStore = useSportMonksFixturesStore();

  const indexedSportMonksLeagues = useMemo(() => {
    if (!sportMonksLeaguesStore.data) return sportMonksLeaguesStore.data;
    return indexSportMonksLeagues(sportMonksLeaguesStore.data);
  }, [sportMonksLeaguesStore.data]);

  const groupedSeasonsByLeagueId = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return groupSeasonsByLeagueId(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  const groupedFixturesBySeasonId = useMemo(() => {
    if (!sportMonksFixturesStore.data) return sportMonksFixturesStore.data;
    return groupFixturesBySeasonId(sportMonksFixturesStore.data);
  }, [sportMonksFixturesStore.data]);

  const [selectedSeasonIds, setSelectedSeasonIds] = useState<Set<string>>(() => new Set());
  const selectedSeasonsCount = Array.from(selectedSeasonIds).length;

  return (
    <MainLayout>
      <h1>Seasons</h1>
      <p className="text-muted-foreground">
        Each season card has a circular selector on the top-right corner, half on and half off the
        card.
      </p>

      <Button onClick={() => createSportMonksSeasonsRequest({ pb })}>Create Seasons Request</Button>
      <br />
      <br />

      <div>
        isLoaded:{" "}
        {sportMonksSeasonsResponsesStore.data?.every((response) => response.status === "success")
          ? "✅"
          : "..."}
      </div>

      <div className="flex flex-row gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span>Filters:</span>
            <Button variant="link" onClick={() => setSearchParams({})} disabled={!selectedLeagueId}>
              Clear all filters
            </Button>
          </div>
          <div className="flex flex-wrap gap-4">
            {Object.entries(groupedSeasonsByLeagueId ?? {}).map(([leagueId]) => {
              const league = indexedSportMonksLeagues?.[leagueId];
              return (
                <Button
                  key={leagueId}
                  onClick={() => setSearchParams(leagueId === selectedLeagueId ? {} : { leagueId })}
                  variant={selectedLeagueId === leagueId ? "default" : "secondary"}
                >
                  {league?.leagueName ?? `Unknown League => ${leagueId}`} ({leagueId})
                </Button>
              );
            })}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger className={cn(buttonVariants({ variant: "outline" }), "shrink-0")}>
            Bulk actions
            <ChevronDown className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-56">
            <DropdownMenuItem
              disabled={selectedSeasonsCount === 0}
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
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <br />
      <br />
      <div className="flex flex-col gap-8">
        {Object.entries(groupedSeasonsByLeagueId ?? {}).map(([leagueId, seasons]) => {
          const isSelected = selectedLeagueId === leagueId;
          if (!isSelected && selectedLeagueId) return <React.Fragment key={leagueId} />;

          const league = indexedSportMonksLeagues?.[leagueId];
          return (
            <div key={leagueId}>
              <h2>{league?.leagueName ?? `Unknown League => ${leagueId}`}</h2>
              <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center overflow-visible pt-3 pr-3">
                {seasons.map((season) => (
                  <Card
                    key={season.id}
                    className="relative overflow-visible hover:bg-secondary cursor-pointer"
                    onClick={() => appNavigation.navigateToFixtures({ seasonId: season.season_id })}
                  >
                    <Checkbox
                      checked={selectedSeasonIds.has(season.season_id)}
                      onCheckedChange={() => {
                        setSelectedSeasonIds((previous) => {
                          const next = new Set(previous);
                          if (next.has(season.season_id)) next.delete(season.season_id);
                          else next.add(season.season_id);

                          return next;
                        });
                      }}
                      onClick={(event) => event.stopPropagation()}
                      aria-label={`Select ${season.season_name}`}
                      className={cn(
                        "absolute top-0 right-0 z-10 size-8 -translate-y-1/2 translate-x-1/2 rounded-full border-2 bg-card shadow-md",
                        "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
                      )}
                    />
                    <CardHeader>
                      <CardTitle>
                        {league ? (
                          <div className="bg-white rounded-sm p-2">
                            <img src={league.leagueImageUrl} />
                          </div>
                        ) : (
                          <div>Unknown League ({leagueId})</div>
                        )}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-center">{season.season_name}</p>
                      <p className="text-center">
                        {groupedFixturesBySeasonId?.[season.season_id]?.length ?? 0} fixtures
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
};

export default IndexPage;
