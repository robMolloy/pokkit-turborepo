import { useNavigate } from "react-router-dom";

export const useAppNavigation = () => {
  const navigate = useNavigate();

  const navigateToLeagues = () => {
    navigate("/leagues");
  };

  const navigateToSeasons = (p: { leagueId?: number }) => {
    const params = new URLSearchParams();
    if (p.leagueId) params.set("leagueId", p.leagueId.toString());
    navigate(`/seasons?${params}`);
  };

  const navigateToFixtures = (p: { leagueId?: number; seasonId?: number }) => {
    const params = new URLSearchParams();
    if (p.leagueId) params.set("leagueId", p.leagueId.toString());
    if (p.seasonId) params.set("seasonId", p.seasonId.toString());
    navigate(`/fixtures?${params}`);
  };

  return {
    navigateToLeagues,
    navigateToSeasons,
    navigateToFixtures,
  };
};
