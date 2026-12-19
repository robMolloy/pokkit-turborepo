import { PocketBase } from "@/config/pocketbaseConfig";
import {
  sportMonksTeamsBySeasonIdRequestSchema,
  sportMonksTeamsBySeasonIdRequestsCollectionName,
  TSportMonksTeamsBySeasonIdRequest,
} from "./sportMonksTeamsBySeasonIdRequestsCollection";

export const createSportMonksTeamsBySeasonIdRequest = async (p: {
  pb: PocketBase;
  data: Pick<TSportMonksTeamsBySeasonIdRequest, "team_id">;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksTeamsBySeasonIdRequestsCollectionName)
      .create({ team_id: p.data.team_id });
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
      messages: [
        "Failed to create sport monks Teams by season id request in createSportMonksTeamsBySeasonIdRequest",
      ] as string[],
    };
  }
};
