import z from "zod";

// const sportMonksLeaguesCollectionId = "pbc_1215967322";
export const sportMonksLeaguesCollectionName = "sportmonks_leagues";

export const sportMonksLeagueSchema = z.object({
  id: z.string(),
  leagueName: z.string(),
  leagueId: z.string(),
  leagueImageUrl: z.string(),
  raw_data: z.unknown(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksLeague = z.infer<typeof sportMonksLeagueSchema>;