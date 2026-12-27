import { pb } from "@/config/pocketbaseConfig";
import { createToastProps } from "@/lib/createToastProps";
import { formatDateAndTime } from "@/lib/dateUtils";
import { useConfigStore } from "@/modules/sportMonksConfig/sportMonksConfigStore";
import { useSportMonksData } from "@/modules/SportMonksData/useSportMonksData";
import { TSportMonksFixture } from "@/modules/sportMonksFixtures/sportMonksFixturesCollection";
import { createSportMonksFixturesBySeasonIdRequest } from "@/modules/sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsApi";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { TSportMonksMatchDetail } from "@/modules/sportMonksMatchDetails/sportMonksMatchDetailsCollection";
import { bulkCreateSportMonksMatchDetailsByFixtureIdRequest } from "@/modules/sportMonksMatchDetailsByFixtureIdRequests/sportMonksMatchDetailsByFixtureIdRequestsApi";
import {
  Button,
  Card,
  CardGrid,
  DisplayAnything,
  ErrorIndicator,
  MainLayout,
  SimpleHoverCard,
} from "@repo/pokkit-components";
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

const DisplayFixtureCard = (p: {
  fixture: TSportMonksFixture;
  league?: TSportMonksLeague;
  matchDetail?: TSportMonksMatchDetail;
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
  bottomLeft?: React.ReactNode;
  bottomRight?: React.ReactNode;
}) => {
  const startingAtLabel = formatDateAndTime(p.fixture.starting_at);
  return (
    <Card
      topLeft={p.topLeft}
      topRight={p.topRight}
      bottomLeft={p.bottomLeft}
      bottomRight={p.bottomRight}
    >
      <CardHeader>
        <CardTitle>
          <div className="text-center">{p.fixture.fixture_name}</div>
          {startingAtLabel ? (
            <div className="text-center text-sm font-normal text-muted-foreground mt-1">
              {startingAtLabel}
            </div>
          ) : null}
          {!!p.matchDetail && (
            <div className="text-center text-lg font-semibold mt-1">
              {`${p.matchDetail.home_team_score} - ${p.matchDetail.away_team_score}`}
            </div>
          )}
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

const FixturesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const seasonIdString = searchParams.get("seasonId");
  const parsedSeasonId = seasonIdString === null ? Number.NaN : Number(seasonIdString);
  const selectedSeasonId = Number.isNaN(parsedSeasonId) ? undefined : parsedSeasonId;

  const {
    sportMonksSeasonsStore,
    sportMonksFixturesStore,
    groupedFixturesBySeasonId,
    indexedSportMonksLeagues,
    indexedSportMonksSeasons,
    indexedSportMonksMatchDetailsByFixtureId,
  } = useSportMonksData();

  const configStore = useConfigStore();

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
              ?.sort((a, b) => (a.sportmonks_league_id < b.sportmonks_league_id ? -1 : 1))
              .map((season) => {
                const seasonId = season.sportmonks_season_id;
                const seasonFixtures = groupedFixturesBySeasonId?.[seasonId];
                return (
                  <Button
                    key={season.id}
                    onClick={() =>
                      setSearchParams(
                        selectedSeasonId === seasonId ? {} : { seasonId: String(seasonId) },
                      )
                    }
                    variant={selectedSeasonId === seasonId ? "default" : "secondary"}
                  >
                    {indexedSportMonksLeagues?.[season.sportmonks_league_id]?.leagueName}:{" "}
                    {season.season_name}{" "}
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
          const isSeasonSelected = selectedSeasonId === seasonId;
          if (!isSeasonSelected && selectedSeasonId !== undefined) {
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
                        configStore.data.isDev ? (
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
                        ) : undefined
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
