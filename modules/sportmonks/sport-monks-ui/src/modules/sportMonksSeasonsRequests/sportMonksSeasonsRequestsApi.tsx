import { PocketBase } from "@/config/pocketbaseConfig";
import {
  sportMonksSeasonsRequestSchema,
  sportMonksSeasonsRequestsCollectionName,
} from "./sportMonksSeasonsRequestsCollection";
import { extractMessageFromPbError } from "@repo/pokkit-auth";

export const createSportMonksSeasonsRequest = async (p: { pb: PocketBase }) => {
  try {
    const response = await p.pb.collection(sportMonksSeasonsRequestsCollectionName).create({});
    const parsedResponse = sportMonksSeasonsRequestSchema.safeParse(response);
    if (!parsedResponse.success)
      return {
        success: false,
        error: parsedResponse.error,
        messages: [
          "Failed to parse sport monks seasons request in createSportMonksSeasonsRequest",
        ] as string[],
      };

    return {
      success: true,
      response,
      messages: [
        "Successfully created sport monks seasons request in createSportMonksSeasonsRequest",
      ] as string[],
    };
  } catch (error) {
    const messagesResp = extractMessageFromPbError({ error });
    const messages = [
      "Failed to create sport monks seasons request in createSportMonksSeasonsRequest",
      ...(messagesResp ?? []),
    ];

    return { success: false, error, messages } as const;
  }
};
