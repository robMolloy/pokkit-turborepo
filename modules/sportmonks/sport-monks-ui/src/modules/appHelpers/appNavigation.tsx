import { useNavigate } from "react-router-dom";

const appNavigationPathnames = {
  leagues: "/manage-leagues",
  seasons: "/manage-seasons",
  fixtures: "/manage-fixtures",
} as const;

export const useAppNavigation = () => {
  const navigate = useNavigate();

  const navigateToLeagues = () => {
    navigate(appNavigationPathnames.leagues);
  };

  const navigateToSeasons = (p: { leagueId?: number }) => {
    const params = new URLSearchParams();
    if (p.leagueId) params.set("leagueId", p.leagueId.toString());
    navigate(`${appNavigationPathnames.seasons}?${params}`);
  };

  const navigateToFixtures = (p: { leagueId?: number; seasonId?: number }) => {
    const params = new URLSearchParams();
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