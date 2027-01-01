import { useSearchParams } from "react-router-dom";

export const useAppSearchParams = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const allSearchParams = Object.fromEntries(searchParams.entries());

  const setLeagueId = (leagueId?: number) => {
    const { leagueId: leagueIdString, ...rest } = allSearchParams;
    setSearchParams(leagueId ? { ...rest, leagueId: leagueId.toString() } : rest);
  };

  const parsedLeagueId = allSearchParams.leagueId ? Number(allSearchParams.leagueId) : Number.NaN;
  const leagueId = Number.isNaN(parsedLeagueId) ? undefined : parsedLeagueId;

  const setSeasonId = (seasonId?: number) => {
    const { seasonId: seasonIdString, ...rest } = allSearchParams;
    setSearchParams(seasonId ? { ...rest, seasonId: seasonId.toString() } : rest);
  };

  const parsedSeasonId = allSearchParams.seasonId ? Number(allSearchParams.seasonId) : Number.NaN;
  const seasonId = Number.isNaN(parsedSeasonId) ? undefined : parsedSeasonId;

  const setDate = (date?: Date) => {
    const { date: dateString, ...rest } = allSearchParams;
    setSearchParams(date ? { ...rest, date: date.toISOString().split("T")[0]! } : rest);
  };

  const naiveDate = new Date(allSearchParams.date ?? "");
  const date = isNaN(naiveDate.valueOf()) ? new Date() : naiveDate;

  return {
    leagueId,
    setLeagueId,
    seasonId,
    setSeasonId,
    date,
    setDate,
    clearParams: () => setSearchParams({}),
  };
};
