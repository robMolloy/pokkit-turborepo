import { PocketBase } from "@/config/pocketbaseConfig";
import {
  sportMonksMatchDetailsByFixtureIdRequestSchema,
  sportMonksMatchDetailsByFixtureIdRequestsCollectionName,
  TSportMonksMatchDetailsByFixtureIdRequest,
} from "./sportMonksMatchDetailsByFixtureIdRequestsCollection";

export const createSportMonksMatchDetailsByFixtureIdRequest = async (p: {
  pb: PocketBase;
  data: Pick<TSportMonksMatchDetailsByFixtureIdRequest, "sportmonks_fixtureId">;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksMatchDetailsByFixtureIdRequestsCollectionName)
      .create({ sportmonks_fixtureId: p.data.sportmonks_fixtureId });
    const parsedResponse = sportMonksMatchDetailsByFixtureIdRequestSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: [
          "Failed to parse sport monks match details by fixture id request in createSportMonksMatchDetailsByFixtureIdRequest",
        ] as string[],
      };

    return {
      success: true,
      response,
      messages: [
        "Successfully created sport monks match details by fixture id request in createSportMonksMatchDetailsByFixtureIdRequest",
      ] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: [
        "Failed to create sport monks match details by fixture id request in createSportMonksMatchDetailsByFixtureIdRequest",
      ] as string[],
    };
  }
};