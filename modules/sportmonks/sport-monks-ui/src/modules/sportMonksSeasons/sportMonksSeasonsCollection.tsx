import z from "zod";

// const sportMonksSeasonsCollectionId = "pbc_4107461592";
export const sportMonksSeasonsCollectionName = "sportmonks_seasons";

export const sportMonksSeasonSchema = z.object({
  id: z.string(),
  season_id: z.string(),
  season_name: z.string(),
  league_id: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksSeason = z.infer<typeof sportMonksSeasonSchema>;
