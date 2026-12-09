import z from "zod";

export const usersCollectionName = "users";
export const userRecordSchema = z.object({
  id: z.string(),
});
