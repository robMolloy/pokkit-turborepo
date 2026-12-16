import z from "zod";

// const sportMonksFixturesBySeasonIdResponsesCollectionId = "pbc_1167727901";
export const sportMonksFixturesBySeasonIdResponsesCollectionName =
  "sportmonks_fixtures_by_season_id_responses";

export const sportMonksFixturesBySeasonIdResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksFixturesBySeasonIdResponse = z.infer<
  typeof sportMonksFixturesBySeasonIdResponseSchema
>;
