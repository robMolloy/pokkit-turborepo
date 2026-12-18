import { useSportMonksFixturesBySeasonIdResponsesStore } from "@/modules/sportMonksFixturesBySeasonIdResponses/sportMonksFixturesBySeasonIdResponsesStore";
import { useSportMonksLeaguesResponsesStore } from "@/modules/sportMonksLeaguesResponses/sportMonksLeaguesResponsesStore";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import { useMemo } from "react";
import { useSportMonksMatchDetailsByFixtureIdResponsesStore } from "../sportMonksMatchDetailsByFixtureIdResponses/sportMonksMatchDetailsByFixtureIdResponsesStore";
import { useSportMonksTeamsBySeasonIdResponsesStore } from "../sportMonksTeamsBySeasonIdResponses/sportMonksTeamsBySeasonIdResponsesStore";

export const useSportMonksResponses = () => {
  const sportMonksFixturesBySeasonIdResponsesStore =
    useSportMonksFixturesBySeasonIdResponsesStore();
  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();
  const sportMonksMatchDetailsByFixtureIdResponsesStore =
    useSportMonksMatchDetailsByFixtureIdResponsesStore();
  const sportMonksTeamsBySeasonIdResponsesStore = useSportMonksTeamsBySeasonIdResponsesStore();

  const isLoading = useMemo(() => {
    return [
      ...(sportMonksFixturesBySeasonIdResponsesStore.data ?? []),
      ...(sportMonksLeaguesResponsesStore.data ?? []),
      ...(sportMonksSeasonsResponsesStore.data ?? []),
      ...(sportMonksMatchDetailsByFixtureIdResponsesStore.data ?? []),
      ...(sportMonksTeamsBySeasonIdResponsesStore.data ?? []),
    ].some((response) => response.status === "pending");
  }, [
    sportMonksFixturesBySeasonIdResponsesStore.data,
    sportMonksLeaguesResponsesStore.data,
    sportMonksSeasonsResponsesStore.data,
    sportMonksMatchDetailsByFixtureIdResponsesStore.data,
    sportMonksTeamsBySeasonIdResponsesStore.data,
  ]);

  return { isLoading };
};
