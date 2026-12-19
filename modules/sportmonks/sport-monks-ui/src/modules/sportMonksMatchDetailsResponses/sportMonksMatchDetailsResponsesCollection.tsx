import z from "zod";

// const sportMonksMatchDetailsResponsesCollectionId = "pbc_1167727908";
export const sportMonksMatchDetailsResponsesCollectionName = "sportmonks_match_details_responses";

export const sportMonksMatchDetailsResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksMatchDetailsResponse = z.infer<typeof sportMonksMatchDetailsResponseSchema>;