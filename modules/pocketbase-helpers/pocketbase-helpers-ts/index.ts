import z from "zod";

export const usersCollectionName = "users";
export const superusersCollectionName = "superusers";

export const userRecordSchema = z.object({
  id: z.string(),
});
export const superuserRecordSchema = z.object({
  id: z.string(),
});
