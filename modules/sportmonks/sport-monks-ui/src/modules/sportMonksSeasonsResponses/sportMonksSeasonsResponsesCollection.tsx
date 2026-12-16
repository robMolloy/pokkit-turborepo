import z from "zod";

// const sportMonksSeasonsResponsesCollectionId = "pbc_1167727906";
export const sportMonksSeasonsResponsesCollectionName = "sportmonks_seasons_responses";

export const sportMonksSeasonsResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksSeasonsResponse = z.infer<typeof sportMonksSeasonsResponseSchema>;
