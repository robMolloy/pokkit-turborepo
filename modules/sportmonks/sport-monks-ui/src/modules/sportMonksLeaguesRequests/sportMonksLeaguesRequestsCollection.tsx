import z from "zod";

// const sportMonksLeaguesRequestsCollectionId = "pbc_1167727601";
export const sportMonksLeaguesRequestsCollectionName = "sportmonks_leagues_requests";

export const sportMonksLeaguesRequestSchema = z.object({
  id: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksLeaguesRequest = z.infer<typeof sportMonksLeaguesRequestSchema>;
