import { z } from "zod";

export const collectionBaseSchema = z.object({
  name: z.string(),
  type: z.string(),
  fields: z.array(z.unknown()),
});
export const collectionsBaseSchema = z.array(collectionBaseSchema);
