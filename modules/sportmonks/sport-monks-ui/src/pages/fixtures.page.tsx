import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import {
  useSportMonksData,
  useThrottledSportMonksData,
} from "@/modules/SportMonksData/useSportMonksData";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { createSportMonksMatchDetailsByFixtureIdRequest } from "@/modules/sportMonksMatchDetailsByFixtureIdRequests/sportMonksMatchDetailsByFixtureIdRequestsApi";
import { Button, MainLayout } from "@repo/pokkit-components";
import {
  buttonVariants,
  CardContent,
  CardDescription,
  CardFooter,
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
import React, { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";

const formatFixtureStartingAt = (startingAt: string | undefined) => {
  if (!startingAt) return undefined;
  const date = new Date(startingAt);
  if (Number.isNaN(date.getTime())) return startingAt;
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

const FixturesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSeasonId = searchParams.get("seasonId") ?? undefined;

  const {
    throttle,
    unthrottle,
    sportMonksSeasonsStore,
    sportMonksFixturesStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
  } = useThrottledSportMonksData();

  const indexedSportMonksFixtures = useMemo(() => {
    if (!sportMonksFixturesStore.data) return undefined;
    return Object.fromEntries(sportMonksFixturesStore.data.map((fixture) => [fixture.id, fixture]));
  }, [sportMonksFixturesStore.data]);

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
            disabled={!selectedSeasonId}
            onClick={() => {
              createSportMonksFixturesBySeasonIdRequest({
                pb,
                data: { sportmonks_seasonId: selectedSeasonId! }, // disabled if no selectedSeasonId
              });
            }}
          >
            Create Fixtures By Season Id Request {selectedSeasonId ? `(${selectedSeasonId})` : ""}
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex gap-2 items-center">
            <span>Season filters:</span>

            <Button variant="link" onClick={() => setSearchParams({})} disabled={!selectedSeasonId}>
              Clear all filters
            </Button>
          </div>

          <div className="flex gap-4 flex-wrap">
            {sportMonksSeasonsStore.data
              ?.sort((a, b) => (parseInt(a.league_id) < parseInt(b.league_id) ? -1 : 1))
              .map((season) => {
                const seasonFixtures = groupedFixturesBySeasonId?.[season.season_id];
                return (
                  <Button
                    key={season.id}
                    onClick={() =>
                      setSearchParams(
                        selectedSeasonId === season.season_id ? {} : { seasonId: season.season_id },
                      )
                    }
                    variant={selectedSeasonId === season.season_id ? "default" : "secondary"}
                  >
                    {indexedSportMonksLeagues?.[season.league_id]?.leagueName}: {season.season_name}{" "}
                    {seasonFixtures?.length ? `(${seasonFixtures.length})` : ""}
                  </Button>
                );
              })}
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
                    throttle();
                    const promises = Array.from(selectedFixtures).map(async (fixture) => {
                      return createSportMonksMatchDetailsByFixtureIdRequest({
                        pb,
                        data: { sportmonks_fixtureId: fixture.fixture_id },
                      });
                    });

                    const resps = await Promise.all(promises);

                    const successCount = resps.filter((resp) => resp.success).length;
                    const failureCount = resps.filter((resp) => !resp.success).length;
                    const successStatus = (() => {
                      if (failureCount > 0 && successCount === 0) return "all_failed" as const;
                      if (failureCount > 0 && successCount > 0) return "some_failed" as const;
                      if (failureCount === 0 && successCount > 0) return "all_succeeded" as const;
                    })();

                    const toastFn = successStatus === "all_succeeded" ? toast.success : toast.error;
                    const toastMessages = (() => {
                      if (successStatus === "all_succeeded")
                        return ["All match details created successfully"];
                      if (successStatus === "some_failed")
                        return ["Some match details failed to create"];
                      return ["All match details failed to create"];
                    })();
                    toastFn(...createToastProps(toastMessages));

                    setSelectedFixtureIds(new Set());
                    unthrottle();
                  }}
                >
                  Create match details for {selectedFixtureIdsCount} fixture
                  {selectedFixtureIdsCount === 1 ? "" : "s"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {Object.entries(groupedFixturesBySeasonId ?? {}).map(([seasonId, fixtures]) => {
          const isSeasonSelected = selectedSeasonId === seasonId;
          if (!isSeasonSelected && selectedSeasonId) return <React.Fragment key={seasonId} />;

          const season = indexedSportMonksSeasons?.[seasonId];
          const league = season?.league_id
            ? indexedSportMonksLeagues?.[season.league_id]
            : undefined;

          return (
            <div key={seasonId}>
              <h2>
                {league?.leagueName}: {season?.season_name}
              </h2>
              <div className="grid grid-cols-[repeat(auto-fill,200px)] gap-4 justify-center">
                {fixtures.map((fixture) => {
                  const matchDetailsScore =
                    indexedSportMonksMatchDetailsByFixtureId?.[fixture.fixture_id]?.score;
                  const startingAtLabel = formatFixtureStartingAt(fixture.starting_at);

                  return (
                    <Card
                      key={fixture.id}
                      checkbox
                      checkboxProps={{
                        checked: selectedFixtureIds.has(fixture.id),
                        onCheckedChange: () => {
                          setSelectedFixtureIds((previous) => {
                            const next = new Set(previous);
                            if (next.has(fixture.id)) next.delete(fixture.id);
                            else next.add(fixture.id);

                            return next;
                          });
                        },
                        "aria-label": `Select ${fixture.fixture_name}`,
                      }}
                    >
                      <CardHeader>
                        <CardTitle>
                          <div className="text-center">{fixture.fixture_name}</div>
                          {startingAtLabel ? (
                            <div className="text-center text-sm font-normal text-muted-foreground mt-1">
                              {startingAtLabel}
                            </div>
                          ) : null}
                          {matchDetailsScore ? (
                            <div className="text-center text-lg font-semibold mt-1">
                              {matchDetailsScore}
                            </div>
                          ) : null}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <CardDescription>
                          <div className="rounded-md p-2 bg-white">
                            {league?.leagueImageUrl ? <img src={league.leagueImageUrl} /> : null}
                          </div>
                        </CardDescription>
                      </CardContent>
                      <CardFooter>
                        <div className="text-center">{fixture.result_info}</div>
                      </CardFooter>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </MainLayout>
  );
};

export default FixturesPage;
