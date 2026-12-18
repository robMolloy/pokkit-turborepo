import {
  groupFixturesBySeasonId,
  useSportMonksFixturesStore,
} from "@/modules/sportMonksFixtures/sportMonksFixturesStore";
import {
  indexSportMonksLeagues,
  useSportMonksLeaguesStore,
} from "@/modules/sportMonksLeagues/sportMonksLeaguesStore";
import {
  indexSportMonksMatchDetailsByFixtureId,
  useSportMonksMatchDetailsStore,
} from "@/modules/sportMonksMatchDetails/sportMonksMatchDetailsStore";
import {
  groupSeasonsByLeagueId,
  indexSportMonksSeasons,
  useSportMonksSeasonsStore,
} from "@/modules/sportMonksSeasons/sportMonksSeasonsStore";
import { useMemo } from "react";

export const useSportMonksData = () => {
  const sportMonksFixturesStore = useSportMonksFixturesStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  const sportMonksMatchDetailsData = useSportMonksMatchDetailsStore((s) => s.data);
  const sportMonksMatchDetailsThrottle = useSportMonksMatchDetailsStore((s) => s.throttle);
  const sportMonksMatchDetailsUnthrottle = useSportMonksMatchDetailsStore((s) => s.unthrottle);
  const sportMonksMatchDetailsStore = useMemo(
    () => ({
      data: sportMonksMatchDetailsData,
      throttle: sportMonksMatchDetailsThrottle,
      unthrottle: sportMonksMatchDetailsUnthrottle,
    }),
    [sportMonksMatchDetailsData, sportMonksMatchDetailsThrottle, sportMonksMatchDetailsUnthrottle],
  );

  const indexedSportMonksLeagues = useMemo(() => {
    if (!sportMonksLeaguesStore.data) return sportMonksLeaguesStore.data;
    return indexSportMonksLeagues(sportMonksLeaguesStore.data);
  }, [sportMonksLeaguesStore.data]);

  const indexedSportMonksSeasons = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return indexSportMonksSeasons(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  const groupedSeasonsByLeagueId = useMemo(() => {
    if (!sportMonksSeasonsStore.data) return sportMonksSeasonsStore.data;
    return groupSeasonsByLeagueId(sportMonksSeasonsStore.data);
  }, [sportMonksSeasonsStore.data]);

  const groupedFixturesBySeasonId = useMemo(() => {
    if (!sportMonksFixturesStore.data) return sportMonksFixturesStore.data;
    return groupFixturesBySeasonId(sportMonksFixturesStore.data);
  }, [sportMonksFixturesStore.data]);

  const indexedSportMonksMatchDetailsByFixtureId = useMemo(() => {
    if (!sportMonksMatchDetailsStore.data) return sportMonksMatchDetailsStore.data;
    return indexSportMonksMatchDetailsByFixtureId(sportMonksMatchDetailsStore.data);
  }, [sportMonksMatchDetailsData]);

  return {
    sportMonksFixturesStore,
    sportMonksSeasonsStore,
    sportMonksLeaguesStore,
    sportMonksMatchDetailsStore,

    groupedFixturesBySeasonId,
    groupedSeasonsByLeagueId,
    indexedSportMonksSeasons,
    indexedSportMonksLeagues,
    indexedSportMonksMatchDetailsByFixtureId,
  };
};
