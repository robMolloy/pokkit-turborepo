import z from "zod";

// const sportMonksSeasonsRequestsCollectionId = "pbc_1167727603";
export const sportMonksSeasonsRequestsCollectionName = "sportmonks_seasons_requests";

export const sportMonksSeasonsRequestSchema = z.object({
  id: z.string(),
  status: z.string(),
  raw_data: z.unknown(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksSeasonsRequest = z.infer<typeof sportMonksSeasonsRequestSchema>;