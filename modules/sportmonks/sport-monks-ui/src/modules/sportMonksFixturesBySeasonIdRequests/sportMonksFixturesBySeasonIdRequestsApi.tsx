import { PocketBase } from "@/config/pocketbaseConfig";
import {
  sportMonksFixturesBySeasonIdRequestSchema,
  sportMonksFixturesBySeasonIdRequestsCollectionName,
} from "./sportMonksFixturesBySeasonIdRequestsCollection";

export const createSportMonksFixturesBySeasonIdRequest = async (p: {
  pb: PocketBase;
  sportmonks_seasonId: string;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksFixturesBySeasonIdRequestsCollectionName)
      .create({ sportmonks_seasonId: p.sportmonks_seasonId });
    const parsedResponse = sportMonksFixturesBySeasonIdRequestSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: [
          "Failed to parse sport monks fixtures by season id request in createSportMonksFixturesBySeasonIdRequest",
        ] as string[],
      };

    return {
      success: true,
      response,
      messages: [
        "Successfully created sport monks fixtures by season id request in createSportMonksFixturesBySeasonIdRequest",
      ] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: [
        "Failed to create sport monks fixtures by season id request in createSportMonksFixturesBySeasonIdRequest",
      ] as string[],
    };
  }
};
