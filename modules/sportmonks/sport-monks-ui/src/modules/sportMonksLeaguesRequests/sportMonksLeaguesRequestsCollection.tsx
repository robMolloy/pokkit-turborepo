import z from "zod";

// const sportMonksLeaguesRequestsCollectionId = "pbc_1167727601";
export const sportMonksLeaguesRequestsCollectionName = "sportmonks_leagues_requests";

export const sportMonksLeaguesRequestSchema = z.object({
  id: z.string(),
  status: z.string(),
  raw_data: z.unknown(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksLeaguesRequest = z.infer<typeof sportMonksLeaguesRequestSchema>;