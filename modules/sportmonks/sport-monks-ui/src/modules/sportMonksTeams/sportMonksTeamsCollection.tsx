import z from "zod";

// const sportMonksTeamsCollectionId = "pbc_1167727912";
export const sportMonksTeamsCollectionName = "sportmonks_teams";

export const sportMonksTeamSchema = z.object({
  id: z.string(),
  team_id: z.string().optional(),
  name: z.string(),
  team_id: z.string(),
  teamImageUrl: z.string(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksTeam = z.infer<typeof sportMonksTeamSchema>;