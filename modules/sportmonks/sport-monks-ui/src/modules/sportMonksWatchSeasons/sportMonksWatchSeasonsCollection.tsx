import z from "zod";

// const sportMonksWatchSeasonsCollectionId = "pbc_1167727919";
export const sportMonksWatchSeasonsCollectionName = "sportmonks_watch_seasons";

export const sportMonksWatchSeasonSchema = z.object({
  id: z.string(),
  sportmonks_season_id: z.number(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksWatchSeason = z.infer<typeof sportMonksWatchSeasonSchema>;