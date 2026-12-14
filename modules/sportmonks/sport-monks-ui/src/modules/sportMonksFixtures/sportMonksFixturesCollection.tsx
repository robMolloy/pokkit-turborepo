import z from "zod";

// const sportMonksFixturesCollectionId = "pbc_3237004622";
export const sportMonksFixturesCollectionName = "sportmonks_fixtures";

export const sportMonksFixtureSchema = z.object({
  id: z.string(),
  raw_data: z.unknown(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksFixture = z.infer<typeof sportMonksFixtureSchema>;