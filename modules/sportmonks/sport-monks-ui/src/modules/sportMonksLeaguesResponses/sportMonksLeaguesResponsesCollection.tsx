import z from "zod";

// const sportMonksLeaguesResponsesCollectionId = "pbc_1167727601";
export const sportMonksLeaguesResponsesCollectionName = "sportmonks_leagues_responses";

export const sportMonksLeaguesResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  raw_data: z.unknown().optional(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksLeaguesResponse = z.infer<typeof sportMonksLeaguesResponseSchema>;
