import { PocketBase } from "@/config/pocketbaseConfig";
import { buildSportMonksApiRequestErrorMessages } from "@/lib/sportMonksApiRequestErrorMessages";
import { TSportMonksFixturesBySeasonIdRequest } from "../sportMonksFixturesBySeasonIdRequests/sportMonksFixturesBySeasonIdRequestsCollection";
import {
  sportMonksFixtureSchema,
  sportMonksFixturesCollectionName,
} from "./sportMonksFixturesCollection";

export const createSportMonksFixture = async (p: {
  pb: PocketBase;
  data: Pick<TSportMonksFixturesBySeasonIdRequest, "sportmonks_seasonId">;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksFixturesCollectionName)
      .create({ sportmonksSeasonId: p.data.sportmonks_seasonId });
    const parsedResponse = sportMonksFixtureSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: ["Failed to parse sport monks fixture in createSportMonksFixture"] as string[],
      };

    return {
      success: true,
      response,
      messages: ["Successfully created sport monks fixture in createSportMonksFixture"] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: buildSportMonksApiRequestErrorMessages({
        error,
        messages: ["Failed to create sport monks fixture in createSportMonksFixture"],
      }),
    };
  }
};
