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
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export const useSportMonksData = () => {
  const sportMonksFixturesStore = useSportMonksFixturesStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  const sportMonksMatchDetailsStore = useSportMonksMatchDetailsStore();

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
  }, [sportMonksMatchDetailsStore.data]);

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

export const useThrottledSportMonksData = () => {
  const sportMonksData = useSportMonksData();
  const sportMonksDataRef = useRef(sportMonksData);
  sportMonksDataRef.current = sportMonksData;

  const {
    sportMonksFixturesStore,
    sportMonksSeasonsStore,
    sportMonksLeaguesStore,
    sportMonksMatchDetailsStore,
    groupedFixturesBySeasonId,
    groupedSeasonsByLeagueId,
    indexedSportMonksSeasons,
    indexedSportMonksLeagues,
    indexedSportMonksMatchDetailsByFixtureId,
  } = sportMonksData;

  const isThrottledRef = useRef(false);
  const throttle = useCallback(() => {
    isThrottledRef.current = true;
  }, []);
  const unthrottle = useCallback(() => {
    isThrottledRef.current = false;
    setThrottledSportMonksData(sportMonksDataRef.current);
  }, []);
  const [throttledSportMonksData, setThrottledSportMonksData] = useState(sportMonksData);

  useEffect(() => {
    if (isThrottledRef.current) return;

    setThrottledSportMonksData(sportMonksDataRef.current);
  }, [
    sportMonksFixturesStore.data,
    sportMonksSeasonsStore.data,
    sportMonksLeaguesStore.data,
    sportMonksMatchDetailsStore.data,
    groupedFixturesBySeasonId,
    groupedSeasonsByLeagueId,
    indexedSportMonksSeasons,
    indexedSportMonksLeagues,
    indexedSportMonksMatchDetailsByFixtureId,
  ]);

  return { throttle, unthrottle, ...throttledSportMonksData };
};
