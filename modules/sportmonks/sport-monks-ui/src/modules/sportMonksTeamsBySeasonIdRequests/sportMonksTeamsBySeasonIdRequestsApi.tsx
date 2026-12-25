import { PocketBase } from "@/config/pocketbaseConfig";
import { buildSportMonksApiRequestErrorMessages } from "@/lib/sportMonksApiRequestErrorMessages";
import {
  sportMonksTeamsBySeasonIdRequestSchema,
  sportMonksTeamsBySeasonIdRequestsCollectionName,
  TSportMonksTeamsBySeasonIdRequest,
} from "./sportMonksTeamsBySeasonIdRequestsCollection";

export const createSportMonksTeamsBySeasonIdRequest = async (p: {
  pb: PocketBase;
  data: Pick<TSportMonksTeamsBySeasonIdRequest, "sportmonks_seasonId">;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksTeamsBySeasonIdRequestsCollectionName)
      .create({ sportmonks_seasonId: p.data.sportmonks_seasonId });
    const parsedResponse = sportMonksTeamsBySeasonIdRequestSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: [
          "Failed to parse sport monks teams by season id request in createSportMonksTeamsBySeasonIdRequest",
        ] as string[],
      };

    return {
      success: true,
      response,
      messages: [
        "Successfully created sport monks Teams by season id request in createSportMonksTeamsBySeasonIdRequest",
      ] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: buildSportMonksApiRequestErrorMessages({
        error,
        messages: [
          "Failed to create sport monks Teams by season id request in createSportMonksTeamsBySeasonIdRequest",
        ],
      }),
    };
  }
};
