import { PocketBase } from "@/config/pocketbaseConfig";
import {
  sportMonksFixtureSchema,
  sportMonksFixturesCollectionName,
} from "./sportMonksFixturesCollection";

export const createSportMonksFixture = async (p: { pb: PocketBase; raw_data?: unknown }) => {
  try {
    const response = await p.pb
      .collection(sportMonksFixturesCollectionName)
      .create(p.raw_data !== undefined ? { raw_data: p.raw_data } : {});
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
      messages: ["Failed to create sport monks fixture in createSportMonksFixture"] as string[],
    };
  }
};