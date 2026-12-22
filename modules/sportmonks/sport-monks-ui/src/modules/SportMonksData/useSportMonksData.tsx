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
import {
  indexSportMonksTeamsByTeamId,
  useSportMonksTeamsStore,
} from "@/modules/sportMonksTeams/sportMonksTeamsStore";
import {
  groupStandingsBySeasonId,
  useSportMonksStandingsStore,
} from "@/modules/sportMonksStandings/sportMonksStandingsStore";
import { useMemo } from "react";

export const useSportMonksData = () => {
  const sportMonksFixturesStore = useSportMonksFixturesStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();
  const sportMonksMatchDetailsStore = useSportMonksMatchDetailsStore();
  const sportMonksTeamsStore = useSportMonksTeamsStore();
  const sportMonksStandingsStore = useSportMonksStandingsStore();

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

  const indexedSportMonksTeamsByTeamId = useMemo(() => {
    if (!sportMonksTeamsStore.data) return sportMonksTeamsStore.data;
    return indexSportMonksTeamsByTeamId(sportMonksTeamsStore.data);
  }, [sportMonksTeamsStore.data]);

  const groupedStandingsBySeasonId = useMemo(() => {
    if (!sportMonksStandingsStore.data) return sportMonksStandingsStore.data;
    return groupStandingsBySeasonId(sportMonksStandingsStore.data);
  }, [sportMonksStandingsStore.data]);

  return {
    sportMonksFixturesStore,
    sportMonksSeasonsStore,
    sportMonksLeaguesStore,
    sportMonksMatchDetailsStore,
    sportMonksTeamsStore,
    sportMonksStandingsStore,

    groupedFixturesBySeasonId,
    groupedStandingsBySeasonId,
    groupedSeasonsByLeagueId,
    indexedSportMonksSeasons,
    indexedSportMonksLeagues,
    indexedSportMonksMatchDetailsByFixtureId,
    indexedSportMonksTeamsByTeamId,
  };
};
