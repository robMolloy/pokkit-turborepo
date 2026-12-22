import z from "zod";

// const sportMonksStandingsCollectionId = "pbc_1167727916";
export const sportMonksStandingsCollectionName = "sportmonks_standings";

export const sportMonksStandingSchema = z.object({
  id: z.string(),
  league_id: z.string(),
  season_id: z.string(),
  participant_id: z.string(),
  position: z.number(),
  points: z.number(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksStanding = z.infer<typeof sportMonksStandingSchema>;