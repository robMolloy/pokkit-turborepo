import z from "zod";

// const sportMonksFixturesCollectionId = "pbc_3237004622";
export const sportMonksFixturesCollectionName = "sportmonks_fixtures";

export const sportMonksFixtureSchema = z.object({
  id: z.string(),
  league_id: z.string(),
  season_id: z.string(),
  fixture_id: z.string(),
  fixture_name: z.string(),
  home_team_id: z.string().optional(),
  away_team_id: z.string().optional(),
  result_info: z.string(),
  starting_at: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksFixture = z.infer<typeof sportMonksFixtureSchema>;
