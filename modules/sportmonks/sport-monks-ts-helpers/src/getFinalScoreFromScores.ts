import z from "zod";

export const sportMonksApiScoreSchema = z.object({
  description: z.string(),
  score: z.object({
    goals: z.number(),
    participant: z.enum(["home", "away"]),
  }),
});

export type TSportMonksApiScore = z.infer<typeof sportMonksApiScoreSchema>;

export const getFinalScoreFromScores = (
  scores: TSportMonksApiScore[],
):
  | { success: true; score: string }
  | { success: false; error: string } => {
  let home: TSportMonksApiScore | undefined;
  let away: TSportMonksApiScore | undefined;

  for (const score of scores) {
    if (score.description !== "CURRENT") continue;
    if (score.score.participant === "home") home = score;
    if (score.score.participant === "away") away = score;
  }

  if (!home || !away) {
    return {
      success: false,
      error: `Unable to create a score string from the scores with this object: ${JSON.stringify(scores)}`,
    };
  }

  return { success: true, score: `${home.score.goals} - ${away.score.goals}` };
};