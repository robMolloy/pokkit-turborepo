import { LeagueFilterSelect } from "@/components/sportMonksFilters/LeagueFilterSelect";
import { SportMonksFilterToolbar } from "@/components/sportMonksFilters/SportMonksFilterToolbar";
import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { useAppNavigation } from "@/modules/appNavigation/appNavigation";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { createSportMonksSeasonsRequest } from "@/modules/sportMonksSeasonsRequests/sportMonksSeasonsRequestsApi";
import { Button, MainLayout } from "@repo/pokkit-components";
import {
  buttonVariants,
  CardContent,
  CardHeader,
  CardTitle,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/pokkit-shadcn";
import { Card } from "@repo/pokkit-components";
import { ChevronDown } from "lucide-react";
import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const IndexPage = () => {
  const appNavigation = useAppNavigation();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedLeagueId = searchParams.get("leagueId") ?? undefined;

  const {
    groupedSeasonsByLeagueId,
    indexedSportMonksLeagues,
    groupedFixturesBySeasonId,
  } = useSportMonksData();

  const leagueIds = useMemo(
    () =>
      Object.keys(groupedSeasonsByLeagueId ?? {}).sort((a, b) => (parseInt(a) < parseInt(b) ? -1 : 1)),
    [groupedSeasonsByLeagueId],
  );

  const seasonsInSelectedLeague = selectedLeagueId
    ? (groupedSeasonsByLeagueId?.[selectedLeagueId] ?? [])
    : [];

  const selectedLeague = selectedLeagueId
    ? indexedSportMonksLeagues?.[selectedLeagueId]
    : undefined;

  const [selectedSeasonIds, setSelectedSeasonIds] = useState<Set<string>>(() => new Set());
  const selectedSeasonsCount = Array.from(selectedSeasonIds).length;

  return (
    <MainLayout>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1>Seasons</h1>

          <Button onClick={() => createSportMonksSeasonsRequest({ pb })}>
            Create Seasons Request
          </Button>
        </div>

        <SportMonksFilterToolbar
          end={
            selectedLeagueId ? (
              <>
                <Button
                  variant="link"
                  onClick={() =>
                    setSelectedSeasonIds(new Set(seasonsInSelectedLeague.map((s) => s.season_id)))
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
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : null
          }
        >
          <LeagueFilterSelect
            leagueIds={leagueIds}
            indexedSportMonksLeagues={indexedSportMonksLeagues ?? undefined}
            value={selectedLeagueId}
            onValueChange={(leagueId) => {
              setSelectedSeasonIds(new Set());
              setSearchParams({ leagueId });
            }}
          />
          <Button
            variant="outline"
            onClick={() => {
              setSelectedSeasonIds(new Set());
              setSearchParams({});
            }}
            disabled={!selectedLeagueId}
          >
            Clear
          </Button>
          <Button variant="link" onClick={() => appNavigation.navigateToLeagues()}>
            Browse leagues
          </Button>
        </SportMonksFilterToolbar>

        {!selectedLeagueId ? (
          <p className="text-muted-foreground">
            Select a league to view its seasons, or open a league from the{" "}
            <button
              type="button"
              className="text-primary underline-offset-4 hover:underline"
              onClick={() => appNavigation.navigateToLeagues()}
            >
              Leagues
            </button>{" "}
            page.
          </p>
        ) : (
          <div className="flex flex-col gap-8">
            <p className="text-sm text-muted-foreground">
              {selectedLeague?.leagueName ?? `League ${selectedLeagueId}`} ·{" "}
              {seasonsInSelectedLeague.length} season
              {seasonsInSelectedLeague.length === 1 ? "" : "s"}
            </p>

            <div>
              <div className="grid grid-cols-[repeat(auto-fill,200px)] justify-center gap-4 overflow-visible pt-3 pr-3">
                {seasonsInSelectedLeague.map((season) => (
                  <Card
                    key={season.id}
                    className="relative cursor-pointer overflow-visible hover:bg-secondary"
                    onClick={() => appNavigation.navigateToFixtures({ seasonId: season.season_id })}
                    checkbox
                    checkboxProps={{
                      checked: selectedSeasonIds.has(season.season_id),
                      onCheckedChange: () => {
                        setSelectedSeasonIds((previous) => {
                          const next = new Set(previous);
                          if (next.has(season.season_id)) next.delete(season.season_id);
                          else next.add(season.season_id);

                          return next;
                        });
                      },
                      "aria-label": `Select ${season.season_name}`,
                    }}
                  >
                    <CardHeader>
                      <CardTitle>
                        {selectedLeague ? (
                          <div className="rounded-sm bg-white p-2">
                            <img src={selectedLeague.leagueImageUrl} alt="" />
                          </div>
                        ) : (
                          <div>Unknown League ({selectedLeagueId})</div>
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
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default IndexPage;