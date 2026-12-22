import z from "zod";

// const sportMonksFixturesCollectionId = "pbc_3237004622";
export const sportMonksFixturesCollectionName = "sportmonks_fixtures";

export const sportMonksFixtureSchema = z.object({
  id: z.string(),
  sportmonks_league_id: z.number(),
  sportmonks_season_id: z.number(),
  sportmonks_fixture_id: z.number(),
  fixture_name: z.string(),
  result_info: z.string(),
  starting_at: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksFixture = z.infer<typeof sportMonksFixtureSchema>;
