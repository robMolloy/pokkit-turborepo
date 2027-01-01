import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { TSportMonksSeason } from "@/modules/sportMonksSeasons/sportMonksSeasonsCollection";
import { Card } from "@repo/pokkit-components";
import { CardContent, CardFooter, CardHeader, CardTitle } from "@repo/pokkit-shadcn";

export const DisplayLeagueCard = (p: {
  league: TSportMonksLeague;
  seasons?: TSportMonksSeason[];
  onClick: () => void;
  bottomLeft?: React.ReactNode;
}) => {
  return (
    <Card
      className="hover:bg-secondary cursor-pointer"
      onClick={p.onClick}
      bottomLeft={p.bottomLeft}
    >
      <CardHeader>
        <CardTitle>{p.league.leagueName}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="bg-white rounded-sm p-2">
          <img src={p.league.leagueImageUrl} />
        </div>
      </CardContent>
      <CardFooter>
        <div>Seasons: {p.seasons?.length ?? 0}</div>
      </CardFooter>
    </Card>
  );
};
