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
  groupStandingsBySeasonId,
  useSportMonksStandingsStore,
} from "@/modules/sportMonksStandings/sportMonksStandingsStore";
import {
  indexSportMonksTeamsById,
  indexSportMonksTeamsByTeamId,
  useSportMonksTeamsStore,
} from "@/modules/sportMonksTeams/sportMonksTeamsStore";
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

  const groupedStandingsBySeasonId = useMemo(() => {
    if (!sportMonksStandingsStore.data) return sportMonksStandingsStore.data;
    return groupStandingsBySeasonId(sportMonksStandingsStore.data);
  }, [sportMonksStandingsStore.data]);

  const indexedSportMonksMatchDetailsByFixtureId = useMemo(() => {
    if (!sportMonksMatchDetailsStore.data) return sportMonksMatchDetailsStore.data;
    return indexSportMonksMatchDetailsByFixtureId(sportMonksMatchDetailsStore.data);
  }, [sportMonksMatchDetailsStore.data]);

  const indexedSportMonksTeamsById = useMemo(() => {
    if (!sportMonksTeamsStore.data) return sportMonksTeamsStore.data;
    return indexSportMonksTeamsById(sportMonksTeamsStore.data);
  }, [sportMonksTeamsStore.data]);

  const indexedSportMonksTeamsByTeamId = useMemo(() => {
    if (!sportMonksTeamsStore.data) return sportMonksTeamsStore.data;
    return indexSportMonksTeamsByTeamId(sportMonksTeamsStore.data);
  }, [sportMonksTeamsStore.data]);

  const indexedSportMonksFixtures = useMemo(() => {
    if (!sportMonksFixturesStore.data) return undefined;
    return Object.fromEntries(sportMonksFixturesStore.data.map((fixture) => [fixture.id, fixture]));
  }, [sportMonksFixturesStore.data]);

  return {
    sportMonksFixturesStore,
    sportMonksSeasonsStore,
    sportMonksLeaguesStore,
    sportMonksMatchDetailsStore,
    sportMonksTeamsStore,
    sportMonksStandingsStore,

    groupedFixturesBySeasonId,
    groupedSeasonsByLeagueId,
    groupedStandingsBySeasonId,
    indexedSportMonksSeasons,
    indexedSportMonksLeagues,
    indexedSportMonksMatchDetailsByFixtureId,
    indexedSportMonksTeamsById,
    indexedSportMonksTeamsByTeamId,
    indexedSportMonksFixtures,
  };
};
