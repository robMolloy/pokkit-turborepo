import { useSportMonksFixturesBySeasonIdResponsesStore } from "@/modules/sportMonksFixturesBySeasonIdResponses/sportMonksFixturesBySeasonIdResponsesStore";
import { useSportMonksLeaguesResponsesStore } from "@/modules/sportMonksLeaguesResponses/sportMonksLeaguesResponsesStore";
import { useSportMonksSeasonsResponsesStore } from "@/modules/sportMonksSeasonsResponses/sportMonksSeasonsResponsesStore";
import { useMemo } from "react";

export const useSportMonksResponses = () => {
  const sportMonksFixturesBySeasonIdResponsesStore =
    useSportMonksFixturesBySeasonIdResponsesStore();
  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();

  const isLoading = useMemo(() => {
    return [
      ...(sportMonksFixturesBySeasonIdResponsesStore.data ?? []),
      ...(sportMonksLeaguesResponsesStore.data ?? []),
      ...(sportMonksSeasonsResponsesStore.data ?? []),
    ].some((response) => response.status === "pending");
  }, [
    sportMonksFixturesBySeasonIdResponsesStore.data,
    sportMonksLeaguesResponsesStore.data,
    sportMonksSeasonsResponsesStore.data,
  ]);

  return { isLoading };
};
