import z from "zod";

// const sportMonksMatchDetailsByFixtureIdRequestsCollectionId = "pbc_1167727907";
export const sportMonksMatchDetailsByFixtureIdRequestsCollectionName =
  "sportmonks_match_details_by_fixture_id_requests";

export const sportMonksMatchDetailsByFixtureIdRequestSchema = z.object({
  id: z.string(),
  sportmonks_fixtureId: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksMatchDetailsByFixtureIdRequest = z.infer<
  typeof sportMonksMatchDetailsByFixtureIdRequestSchema
>;