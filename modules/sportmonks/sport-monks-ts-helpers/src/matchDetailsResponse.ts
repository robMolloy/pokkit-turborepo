import z from "zod";
import { sportMonksApiScoreSchema } from "./getFinalScoreFromScores";

export const sportMonksMatchDetailsApiResponseSchema = z.object({
  data: z.object({
    scores: z.array(sportMonksApiScoreSchema),
  }),
});

export type TSportMonksMatchDetailsApiResponse = z.infer<typeof sportMonksMatchDetailsApiResponseSchema>;

export const parseSportMonksMatchDetailsApiResponse = (rawData: unknown) => {
  let value = rawData;
  if (typeof rawData === "string") {
    try {
      value = JSON.parse(rawData) as unknown;
    } catch (error) {
      return { success: false as const, error };
    }
  }

  const parsed = sportMonksMatchDetailsApiResponseSchema.safeParse(value);
  if (!parsed.success) return { success: false as const, error: parsed.error };

  return { success: true as const, data: parsed.data };
};