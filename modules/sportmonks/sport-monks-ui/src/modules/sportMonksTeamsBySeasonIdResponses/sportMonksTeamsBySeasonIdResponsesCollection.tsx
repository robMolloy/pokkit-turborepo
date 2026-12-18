import z from "zod";

// const sportMonksTeamsBySeasonIdResponsesCollectionId = "pbc_1167727911";
export const sportMonksTeamsBySeasonIdResponsesCollectionName =
  "sportmonks_teams_by_season_id_responses";

export const sportMonksTeamsBySeasonIdResponseSchema = z.object({
  id: z.string(),
  status: z.enum(["pending", "running", "success", "failed"]),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksTeamsBySeasonIdResponse = z.infer<
  typeof sportMonksTeamsBySeasonIdResponseSchema
>;