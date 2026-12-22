import { useSportMonksFixturesBySeasonIdResponsesStore } from "@/modules/sportMonksFixturesBySeasonIdResponses/sportMonksFixturesBySeasonIdResponsesStore";
import { useSportMonksLeaguesResponsesStore } from "@/modules/sportMonksLeaguesResponses/sportMonksLeaguesResponsesStore";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import { useMemo } from "react";
import { useSportMonksMatchDetailSingularResponsesStore } from "../sportMonksMatchDetailSingularResponses/sportMonksMatchDetailSingularResponsesStore";
import { useSportMonksTeamsBySeasonIdResponsesStore } from "../sportMonksTeamsBySeasonIdResponses/sportMonksTeamsBySeasonIdResponsesStore";
import { useSportMonksStandingsResponsesStore } from "../sportMonksStandingsResponses/sportMonksStandingsResponsesStore";

export const useSportMonksResponses = () => {
  const sportMonksFixturesBySeasonIdResponsesStore =
    useSportMonksFixturesBySeasonIdResponsesStore();
  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();
  const sportMonksMatchDetailSingularResponsesStore =
    useSportMonksMatchDetailSingularResponsesStore();
  const sportMonksTeamsBySeasonIdResponsesStore = useSportMonksTeamsBySeasonIdResponsesStore();
  const sportMonksStandingsResponsesStore = useSportMonksStandingsResponsesStore();

  const isLoading = useMemo(() => {
    return [
      ...(sportMonksFixturesBySeasonIdResponsesStore.data ?? []),
      ...(sportMonksLeaguesResponsesStore.data ?? []),
      ...(sportMonksSeasonsResponsesStore.data ?? []),
      ...(sportMonksMatchDetailSingularResponsesStore.data ?? []),
      ...(sportMonksTeamsBySeasonIdResponsesStore.data ?? []),
      ...(sportMonksStandingsResponsesStore.data ?? []),
    ].some((response) => response.status === "pending");
  }, [
    sportMonksFixturesBySeasonIdResponsesStore.data,
    sportMonksLeaguesResponsesStore.data,
    sportMonksSeasonsResponsesStore.data,
    sportMonksMatchDetailSingularResponsesStore.data,
    sportMonksTeamsBySeasonIdResponsesStore.data,
    sportMonksStandingsResponsesStore.data,
  ]);

  return { isLoading };
};
