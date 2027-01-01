import { useNavigate, useSearchParams } from "react-router-dom";

const appNavigationPathnames = {
  leagues: "/manage-leagues",
  seasons: "/manage-seasons",
  fixtures: "/manage-fixtures",
} as const;

export const useAppNavigation = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const navigateToLeagues = (p: { keepParams?: boolean }) => {
    const params = new URLSearchParams(p.keepParams ? searchParams : undefined);

    navigate(`${appNavigationPathnames.leagues}?${params}`);
  };

  const navigateToSeasons = (p: { leagueId?: number; keepParams?: boolean }) => {
    const params = new URLSearchParams(p.keepParams ? searchParams : undefined);
    if (p.leagueId) params.set("leagueId", p.leagueId.toString());
    navigate(`${appNavigationPathnames.seasons}?${params}`);
  };

  const navigateToFixtures = (p: {
    leagueId?: number;
    seasonId?: number;
    keepParams?: boolean;
  }) => {
    const params = new URLSearchParams(p.keepParams ? searchParams : undefined);
    if (p.leagueId) params.set("leagueId", p.leagueId.toString());
    if (p.seasonId) params.set("seasonId", p.seasonId.toString());
    navigate(`${appNavigationPathnames.fixtures}?${params}`);
  };

  return {
    pathnames: appNavigationPathnames,
    navigateToLeagues,
    navigateToSeasons,
    navigateToFixtures,
  };
};
