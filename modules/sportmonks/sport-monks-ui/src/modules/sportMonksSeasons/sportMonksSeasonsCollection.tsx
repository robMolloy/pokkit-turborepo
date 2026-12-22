import z from "zod";

// const sportMonksSeasonsCollectionId = "pbc_4107461592";
export const sportMonksSeasonsCollectionName = "sportmonks_seasons";

export const sportMonksSeasonSchema = z.object({
  id: z.string(),
  sportmonks_season_id: z.number(),
  season_name: z.string(),
  sportmonks_league_id: z.number(),
  starting_at: z.string().optional(),
  ending_at: z.string().optional(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksSeason = z.infer<typeof sportMonksSeasonSchema>;
