import { PocketBase } from "@/config/pocketbaseConfig";
import { buildSportMonksApiRequestErrorMessages } from "@/lib/sportMonksApiRequestErrorMessages";
import {
  sportMonksLeaguesRequestSchema,
  sportMonksLeaguesRequestsCollectionName,
} from "./sportMonksLeaguesRequestsCollection";

export const createSportMonksLeaguesRequest = async (p: { pb: PocketBase }) => {
  try {
    const response = await p.pb.collection(sportMonksLeaguesRequestsCollectionName).create({});
    const parsedResponse = sportMonksLeaguesRequestSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: [
          "Failed to parse sport monks leagues request in createSportMonksLeaguesRequest",
        ] as string[],
      };

    return {
      success: true,
      response,
      messages: [
        "Successfully created sport monks leagues request in createSportMonksLeaguesRequest",
      ] as string[],
    };
  } catch (error) {
    return {
      success: false,
      error,
      messages: buildSportMonksApiRequestErrorMessages({
        error,
        messages: [
          "Failed to create sport monks leagues request in createSportMonksLeaguesRequest",
        ],
      }),
    };
  }
};
