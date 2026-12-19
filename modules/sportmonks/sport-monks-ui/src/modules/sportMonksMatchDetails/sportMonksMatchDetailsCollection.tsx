import z from "zod";

// const sportMonksMatchDetailsCollectionId = "pbc_1167727909";
export const sportMonksMatchDetailsCollectionName = "sportmonks_match_details";

export const sportMonksMatchDetailsSchema = z.object({
  id: z.string(),
  league_id: z.string(),
  season_id: z.string(),
  fixture_id: z.string(),
  home_team_id: z.string(),
  away_team_id: z.string(),
  score: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksMatchDetails = z.infer<typeof sportMonksMatchDetailsSchema>;