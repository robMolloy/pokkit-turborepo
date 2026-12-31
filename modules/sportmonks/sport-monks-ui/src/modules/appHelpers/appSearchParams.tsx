import { useSearchParams } from "react-router-dom";

export const useAppSearchParams = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const allSearchParams = Object.fromEntries(searchParams);

  const setLeagueId = (leagueId?: number) => {
    const { leagueId: leagueIdString, ...rest } = allSearchParams;
    setSearchParams(leagueId ? { ...rest, leagueId: leagueId.toString() } : rest);
  };

  const parsedLeagueId = allSearchParams.leagueId ? Number(allSearchParams.leagueId) : Number.NaN;
  const leagueId = Number.isNaN(parsedLeagueId) ? undefined : parsedLeagueId;

  return {
    leagueId,
    setLeagueId,
    clearParams: () => setSearchParams({}),
  };
};
