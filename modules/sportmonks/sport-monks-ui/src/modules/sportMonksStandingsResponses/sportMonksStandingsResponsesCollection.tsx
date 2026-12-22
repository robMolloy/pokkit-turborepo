import z from "zod";

// const sportMonksStandingsResponsesCollectionId = "pbc_1167727918";
export const sportMonksStandingsResponsesCollectionName = "sportmonks_standings_responses";

export const sportMonksStandingsResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksStandingsResponse = z.infer<typeof sportMonksStandingsResponseSchema>;