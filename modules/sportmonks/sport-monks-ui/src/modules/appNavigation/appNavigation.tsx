import { useNavigate } from "react-router-dom";

export const useAppNavigation = () => {
  const navigate = useNavigate();

  const navigateToLeagues = () => {
    navigate("/leagues");
  };

  const navigateToSeasons = (p?: { leagueId?: string }) => {
    if (p?.leagueId) {
      navigate(`/seasons?leagueId=${p.leagueId}`);
    } else {
      navigate("/seasons");
    }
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
