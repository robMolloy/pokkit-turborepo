import { useNavigate } from "react-router-dom";

export const useAppNavigation = () => {
  const navigate = useNavigate();

  const navigateToLeagues = () => {
    navigate("/leagues");
  };

  const navigateToSeasons = (p: { leagueId: string }) => {
    navigate(`/seasons?leagueId=${p.leagueId}`);
  };
  const navigateToFixtures = (p: { seasonId: string }) => {
    navigate(`/fixtures?seasonId=${p.seasonId}`);
  };

  return {
    navigateToLeagues,
    navigateToSeasons,
    navigateToFixtures,
  };
};
