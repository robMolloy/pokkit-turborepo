import z from "zod";

// const sportMonksStandingsRequestsCollectionId = "pbc_1167727917";
export const sportMonksStandingsRequestsCollectionName = "sportmonks_standings_requests";

export const sportMonksStandingsRequestSchema = z.object({
  id: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksStandingsRequest = z.infer<typeof sportMonksStandingsRequestSchema>;