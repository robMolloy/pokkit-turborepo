import { useSearchParams } from "react-router-dom";

export const useAppSearchParams = () => {
  const [searchParams, setSearchParamsInit] = useSearchParams();
  const allSearchParams = Object.fromEntries(searchParams.entries());

  const setSearchParams = (
    newSearchParams: Partial<{
      leagueId?: number;
      seasonId?: number;
      date?: Date;
    }>,
  ) => {
    const { leagueId, seasonId, date } = newSearchParams;
    const params: Record<string, string> = {};
    if (leagueId) params.leagueId = leagueId.toString();
    if (seasonId) params.seasonId = seasonId.toString();
    if (date) params.date = date.toISOString().split("T")[0]!;
    setSearchParamsInit(params);
  };

  const setLeagueId = (leagueId?: number) => setSearchParams({ ...allSearchParams, leagueId });
  const getLeagueId = () => {
    const parsedLeagueId = allSearchParams.leagueId ? Number(allSearchParams.leagueId) : Number.NaN;
    return Number.isNaN(parsedLeagueId) ? undefined : parsedLeagueId;
  };
  const leagueId = getLeagueId();

  const setSeasonId = (seasonId?: number) => setSearchParams({ ...allSearchParams, seasonId });
  const getSeasonId = () => {
    const parsedSeasonId = allSearchParams.seasonId ? Number(allSearchParams.seasonId) : Number.NaN;
    return Number.isNaN(parsedSeasonId) ? undefined : parsedSeasonId;
  };
  const seasonId = getSeasonId();

  const setDate = (date?: Date) => setSearchParams({ ...allSearchParams, date });
  const getDate = () => {
    const parsedDate = allSearchParams.date ? new Date(allSearchParams.date) : new Date();
    return isNaN(parsedDate.valueOf()) ? new Date() : parsedDate;
  };
  const date = getDate();

  return {
    leagueId,
    setLeagueId,
    seasonId,
    setSeasonId,
    date,
    setDate,
    clearParams: () => setSearchParams({}),
    setSearchParams,
  };
};
