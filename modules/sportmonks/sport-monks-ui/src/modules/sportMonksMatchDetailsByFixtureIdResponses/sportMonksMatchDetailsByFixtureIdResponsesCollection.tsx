import z from "zod";

// const sportMonksMatchDetailsByFixtureIdResponsesCollectionId = "pbc_1167727908";
export const sportMonksMatchDetailsByFixtureIdResponsesCollectionName =
  "sportmonks_match_details_by_fixture_id_responses";

export const sportMonksMatchDetailsByFixtureIdResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  requestRelationId: z.string(),
  raw_data: z.unknown().optional(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksMatchDetailsByFixtureIdResponse = z.infer<
  typeof sportMonksMatchDetailsByFixtureIdResponseSchema
>;