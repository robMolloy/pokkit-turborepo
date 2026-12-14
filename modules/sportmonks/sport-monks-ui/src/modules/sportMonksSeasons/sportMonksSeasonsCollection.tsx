import z from "zod";

// const sportMonksSeasonsCollectionId = "pbc_4107461592";
export const sportMonksSeasonsCollectionName = "sportmonks_seasons";

export const sportMonksSeasonSchema = z.object({
  id: z.string(),
  raw_data: z.unknown(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksSeason = z.infer<typeof sportMonksSeasonSchema>;