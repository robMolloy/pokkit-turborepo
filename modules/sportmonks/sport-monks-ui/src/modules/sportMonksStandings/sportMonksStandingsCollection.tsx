import z from "zod";

// const sportMonksStandingsCollectionId = "pbc_1167727816";
export const sportMonksStandingsCollectionName = "sportmonks_standings";

export const sportMonksStandingSchema = z.object({
  id: z.string(),
  sportmonks_league_id: z.number(),
  sportmonks_season_id: z.number(),
  sportmonks_participant_id: z.number(),
  position: z.number(),
  points: z.number(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksStanding = z.infer<typeof sportMonksStandingSchema>;
