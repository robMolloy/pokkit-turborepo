import z from "zod";

export const superusersCollectionName = "_superusers";

export const superuserRecordSchema = z.object({
  id: z.string(),
});
