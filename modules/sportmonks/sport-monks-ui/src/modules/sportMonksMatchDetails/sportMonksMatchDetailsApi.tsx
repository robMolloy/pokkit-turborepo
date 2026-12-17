import { PocketBase } from "@/config/pocketbaseConfig";
import {
  getFinalScoreFromScores,
  parseSportMonksMatchDetailsApiResponse,
} from "@repo/sport-monks-ts-helpers";
import { TSportMonksMatchDetailsByFixtureIdResponse } from "../sportMonksMatchDetailsByFixtureIdResponses/sportMonksMatchDetailsByFixtureIdResponsesCollection";
import {
  sportMonksMatchDetailsCollectionName,
  sportMonksMatchDetailsSchema,
} from "./sportMonksMatchDetailsCollection";

export const createSportMonksMatchDetailFromSuccessfulResponse = async (p: {
  pb: PocketBase;
  response: TSportMonksMatchDetailsByFixtureIdResponse;
}) => {
  if (p.response.status !== "success") {
    return {
      success: false,
      skipped: true,
      messages: ["Match details response is not successful; skipping match detail creation"],
    } as const;
  }

  const parsedApiResponse = parseSportMonksMatchDetailsApiResponse(p.response.raw_data);
  if (!parsedApiResponse.success) {
    return {
      success: false,
      error: parsedApiResponse.error,
      messages: [
        "Failed to parse match details API response in createSportMonksMatchDetailFromSuccessfulResponse",
      ] as string[],
    };
  }

  const scoreResult = getFinalScoreFromScores(parsedApiResponse.data.data.scores);
  if (!scoreResult.success) {
    return {
      success: false,
      error: scoreResult.error,
      messages: [
        "Failed to derive score string in createSportMonksMatchDetailFromSuccessfulResponse",
      ] as string[],
    };
  }

  try {
    const record = await p.pb
      .collection(sportMonksMatchDetailsCollectionName)
      .create({ score: scoreResult.score });
    const parsedRecord = sportMonksMatchDetailsSchema.safeParse(record);
    if (!parsedRecord.success) {
      return {
        success: false,
        error: parsedRecord.error,
        messages: [
          "Failed to parse sport monks match detail in createSportMonksMatchDetailFromSuccessfulResponse",
        ] as string[],
      };
    }

    return {
      success: true,
      response: parsedRecord.data,
      messages: [
        "Successfully created sport monks match detail in createSportMonksMatchDetailFromSuccessfulResponse",
      ] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: [
        "Failed to create sport monks match detail in createSportMonksMatchDetailFromSuccessfulResponse",
      ] as string[],
    };
  }
};