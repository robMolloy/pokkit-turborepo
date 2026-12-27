import { TSportMonksFixture } from "@/modules/sportMonksFixtures/sportMonksFixturesCollection";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { TSportMonksSeason } from "@/modules/sportMonksSeasons/sportMonksSeasonsCollection";
import { Card } from "@repo/pokkit-components";
import { CardContent, CardHeader, CardTitle } from "@repo/pokkit-shadcn";
import React from "react";

export const DisplaySeasonCard = (p: {
  league?: TSportMonksLeague;
  season: TSportMonksSeason;
  fixtures?: TSportMonksFixture[];
  onClick?: () => void;
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
  bottomLeft?: React.ReactNode;
}) => {
  return (
    <Card onClick={p.onClick} topLeft={p.topLeft} topRight={p.topRight} bottomLeft={p.bottomLeft}>
      <CardHeader>
        <CardTitle>
          {p.league ? (
            <div className="bg-white rounded-sm p-2">
              <img src={p.league.leagueImageUrl} />
            </div>
          ) : (
            <div>Unknown League ({p.season.sportmonks_league_id})</div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-center">{p.season.season_name}</p>
        <p className="text-center">{p.fixtures?.length ?? 0} fixtures</p>
      </CardContent>
    </Card>
  );
};
