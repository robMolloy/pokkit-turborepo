import z from "zod";

// const sportMonksFixturesBySeasonIdRequestsCollectionId = "pbc_1167727602";
export const sportMonksFixturesBySeasonIdRequestsCollectionName =
  "sportmonks_fixtures_by_season_id_requests";

export const sportMonksFixturesBySeasonIdRequestSchema = z.object({
  id: z.string(),
  sportmonks_seasonId: z.string(),
  status: z.string(),
  raw_data: z.unknown(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksFixturesBySeasonIdRequest = z.infer<
  typeof sportMonksFixturesBySeasonIdRequestSchema
>;