import { PocketBase } from "@/config/pocketbaseConfig";
import {
  sportMonksStandingsRequestSchema,
  sportMonksStandingsRequestsCollectionName,
  TSportMonksStandingsRequest,
} from "./sportMonksStandingsRequestsCollection";

export const createSportMonksStandingsRequest = async (p: {
  pb: PocketBase;
  data: Pick<TSportMonksStandingsRequest, "sportmonks_seasonId">;
}) => {
  try {
    const response = await p.pb
      .collection(sportMonksStandingsRequestsCollectionName)
      .create({ sportmonks_seasonId: p.data.sportmonks_seasonId });
    const parsedResponse = sportMonksStandingsRequestSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: [
          "Failed to parse sport monks standings request in createSportMonksStandingsRequest",
        ] as string[],
      };

    return {
      success: true,
      response,
      messages: [
        "Successfully created sport monks standings request in createSportMonksStandingsRequest",
      ] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: [
        "Failed to create sport monks standings request in createSportMonksStandingsRequest",
      ] as string[],
    };
  }
};