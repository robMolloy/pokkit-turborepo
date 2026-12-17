import type PocketBase from "pocketbase";

export {
  getFinalScoreFromScores,
  sportMonksApiScoreSchema,
  type TSportMonksApiScore,
} from "./src/getFinalScoreFromScores";
export {
  parseSportMonksMatchDetailsApiResponse,
  sportMonksMatchDetailsApiResponseSchema,
  type TSportMonksMatchDetailsApiResponse,
} from "./src/matchDetailsResponse";

export const superuserEmail = "admin@admin.com";
export const superuserPassword = "admin@admin.com";

export const superusersCollectionName = "_superusers";

export const authDefaultSuperuserWithEmailAndPassword = (p: { pb: PocketBase }) =>
  p.pb
    .collection(superusersCollectionName)
    .authWithPassword(superuserEmail, superuserPassword);
