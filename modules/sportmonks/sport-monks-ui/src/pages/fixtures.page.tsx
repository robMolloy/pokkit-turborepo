import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksFixture } from "@/modules/sportMonksFixtures/sportMonksFixturesCollection";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { bulkCreateSportMonksMatchDetailsByFixtureIdRequest } from "@/modules/sportMonksMatchDetailsByFixtureIdRequests/sportMonksMatchDetailsByFixtureIdRequestsApi";
import { Button, Card, MainLayout } from "@repo/pokkit-components";
import {
  buttonVariants,
  CardContent,
  CardDescription,
  CardFooter,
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

const formatFixtureStartingAt = (startingAt: string | undefined) => {
  if (!startingAt) return undefined;
  const date = new Date(startingAt);
  if (Number.isNaN(date.getTime())) return startingAt;
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
};

const DisplayFixtureCard = (p: {
  fixture: TSportMonksFixture;
  league?: TSportMonksLeague;
  matchDetailsScore?: string;
  startingAtLabel?: string;
  topRight?: React.ReactNode;
}) => {
  return (
    <Card topRight={p.topRight}>
      <CardHeader>
        <CardTitle>
          <div className="text-center">{p.fixture.fixture_name}</div>
          {p.startingAtLabel ? (
            <div className="text-center text-sm font-normal text-muted-foreground mt-1">
              {p.startingAtLabel}
            </div>
          ) : null}
          {p.matchDetailsScore ? (
            <div className="text-center text-lg font-semibold mt-1">{p.matchDetailsScore}</div>
          ) : null}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>
          <div className="rounded-md p-2 bg-white">
            {p.league?.leagueImageUrl ? <img src={p.league.leagueImageUrl} /> : null}
          </div>
        </CardDescription>
      </CardContent>
      <CardFooter>
        <div className="text-center">{p.fixture.result_info}</div>
      </CardFooter>
    </Card>
  );
};

const countRef = { value: 0 };
const FixturesPage = () => {
  countRef.value += 1;
  console.log(`FixturesPage:${countRef.value}`);

  const [searchParams, setSearchParams] = useSearchParams();
  const selectedSeasonId = searchParams.get("seasonId") ?? undefined;

  const {
    sportMonksSeasonsStore,
    sportMonksFixturesStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
  } = useSportMonksData();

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
                    const bulkResponse = await bulkCreateSportMonksMatchDetailsByFixtureIdRequest({
                      pb,
                      fixtureIds: selectedFixtures.map((fixture) => fixture.fixture_id),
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
                  const matchDetail =
                    indexedSportMonksMatchDetailsByFixtureId?.[fixture.fixture_id];
                  const matchDetailsScore = `${matchDetail?.home_team_score} - ${matchDetail?.away_team_score}`;
                  const startingAtLabel = formatFixtureStartingAt(fixture.starting_at);

                  return (
                    <DisplayFixtureCard
                      key={fixture.id}
                      fixture={fixture}
                      league={league}
                      matchDetailsScore={matchDetailsScore}
                      startingAtLabel={startingAtLabel}
                      topRight={
                        <Checkbox
                          className={cn(
                            "size-8 translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-card shadow-md",
                            "data-[state=checked]:border-primary data-[state=checked]:bg-primary",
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
                    />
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
