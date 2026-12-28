import { PocketBase } from "@/config/pocketbaseConfig";
import {
  sportMonksLeaguesRequestSchema,
  sportMonksLeaguesRequestsCollectionName,
} from "./sportMonksLeaguesRequestsCollection";
import { extractMessageFromPbError } from "@repo/pokkit-auth";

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
    const messagesResp = extractMessageFromPbError({ error });
    const messages = [
      "Failed to create sport monks leagues request in createSportMonksLeaguesRequest",
      ...(messagesResp ?? []),
    ];
    return { success: false, error, messages } as const;
  }
};
