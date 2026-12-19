import z from "zod";

// const sportMonksMatchDetailSingularResponsesCollectionId = "pbc_1167727908";
export const sportMonksMatchDetailSingularResponsesCollectionName =
  "sportmonks_match_detail_singular_responses";

export const sportMonksMatchDetailSingularResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksMatchDetailSingularResponse = z.infer<
  typeof sportMonksMatchDetailSingularResponseSchema
>;