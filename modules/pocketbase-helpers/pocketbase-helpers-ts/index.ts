import z from "zod";

export const usersCollectionName = "users";
export const superusersCollectionName = "_superusers";

export const userRecordSchema = z.object({
  id: z.string(),
});
export const superuserRecordSchema = z.object({
  id: z.string(),
});

export {
  userPayloadBuilder,
  superuserPayloadBuilder,
  type TAuthCollectionCreatePayload,
  type TUserPayloadCreateData,
  type TSuperuserPayloadCreateData,
} from "./src/authCollectionPayloadBuilders";