import { PocketBase } from "@/config/pocketbaseConfig";
import { buildSportMonksApiRequestErrorMessages } from "@/lib/sportMonksApiRequestErrorMessages";
import {
  sportMonksFixturesBySeasonIdRequestSchema,
  sportMonksFixturesBySeasonIdRequestsCollectionName,
  TSportMonksFixturesBySeasonIdRequest,
} from "./sportMonksFixturesBySeasonIdRequestsCollection";

export const createSportMonksFixturesBySeasonIdRequest = async (p: {
  pb: PocketBase;
  data: Pick<TSportMonksFixturesBySeasonIdRequest, "sportmonks_seasonId">;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksFixturesBySeasonIdRequestsCollectionName)
      .create({ sportmonks_seasonId: p.data.sportmonks_seasonId });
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
      messages: buildSportMonksApiRequestErrorMessages({
        error,
        messages: [
          "Failed to create sport monks fixtures by season id request in createSportMonksFixturesBySeasonIdRequest",
        ],
      }),
    };
  }
};
