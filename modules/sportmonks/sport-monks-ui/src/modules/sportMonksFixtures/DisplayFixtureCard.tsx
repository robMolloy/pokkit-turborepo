import { formatDateAndTime } from "@/lib/dateUtils";
import { TSportMonksFixture } from "@/modules/sportMonksFixtures/sportMonksFixturesCollection";
import { TSportMonksLeague } from "@/modules/sportMonksLeagues/sportMonksLeaguesCollection";
import { TSportMonksMatchDetail } from "@/modules/sportMonksMatchDetails/sportMonksMatchDetailsCollection";
import { Card } from "@repo/pokkit-components";
import {
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@repo/pokkit-shadcn";
import React from "react";

export const DisplayFixtureCard = (p: {
  fixture: TSportMonksFixture;
  league?: TSportMonksLeague;
  matchDetail?: TSportMonksMatchDetail;
  topLeft?: React.ReactNode;
  topRight?: React.ReactNode;
  bottomLeft?: React.ReactNode;
  bottomRight?: React.ReactNode;
}) => {
  const startingAtLabel = formatDateAndTime(p.fixture.starting_at);
  return (
    <Card
      topLeft={p.topLeft}
      topRight={p.topRight}
      bottomLeft={p.bottomLeft}
      bottomRight={p.bottomRight}
    >
      <CardHeader>
        <CardTitle>
          <div className="text-center">{p.fixture.fixture_name}</div>
          {startingAtLabel ? (
            <div className="text-center text-sm font-normal text-muted-foreground mt-1">
              {startingAtLabel}
            </div>
          ) : null}
          {!!p.matchDetail && (
            <div className="text-center text-lg font-semibold mt-1">
              {`${p.matchDetail.home_team_score} - ${p.matchDetail.away_team_score}`}
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription>
          <div className="rounded-md p-2 bg-white">
            {p.league?.leagueImageUrl ? <img src={p.league.leagueImageUrl} /> : null}
          </div>
        </CardDescription>
      </CardContent>
      <CardFooter>
        <div className="text-center">{p.fixture.result_info}</div>
      </CardFooter>
    </Card>
  );
};
