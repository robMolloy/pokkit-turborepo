import z from "zod";

// const sportMonksTeamsBySeasonIdRequestsCollectionId = "pbc_1167727602";
export const sportMonksTeamsBySeasonIdRequestsCollectionName =
  "sportmonks_teams_by_season_id_requests";

export const sportMonksTeamsBySeasonIdRequestSchema = z.object({
  id: z.string(),
  sportmonks_seasonId: z.number(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksTeamsBySeasonIdRequest = z.infer<
  typeof sportMonksTeamsBySeasonIdRequestSchema
>;
