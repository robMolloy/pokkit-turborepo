import PocketBase from "pocketbase";
import z from "zod";
import { usersCollectionName } from "@repo/pocketbase-ts-helpers";
import type { TUserPayloadCreateData } from "@repo/pocketbase-ts-helpers";
import { runtimeSecretsCollectionName } from "../collectionNames";

export const runtimeSecretsRole = z.enum(["superadmin", "admin", "standard"]);
export const runtimeSecretsStatus = z.enum(["approved", "pending", "blocked"]);

export type TRuntimeSecretsRole = z.infer<typeof runtimeSecretsRole>;
export type TRuntimeSecretsStatus = z.infer<typeof runtimeSecretsStatus>;

export const runtimeSecretSchema = z.object({
  id: z.string(),
  userId: z.string(),
  role: runtimeSecretsRole,
  status: runtimeSecretsStatus,
});
export type TRuntimeSecret = z.infer<typeof runtimeSecretSchema>;
export type TRuntimeSecretsCreatePayload = {
  userId: string;
  role: TRuntimeSecretsRole;
  status: TRuntimeSecretsStatus;
};

export const runtimeSecretsPayloadBuilder = {
  forCreateData: <T extends TRuntimeSecretsCreatePayload>(p: T) =>
    ({ userId: p.userId, role: p.role, status: p.status }) as T,
};

export const runtimeSecretsCollectionNames = [runtimeSecretsCollectionName];

export const createUserAndRuntimeSecrets = async (p: {
  user: {
    toBeActionedByPb: PocketBase;
    payload: TUserPayloadCreateData;
    shouldAuthenticate?: boolean;
  };
  runtimeSecrets?: {
    toBeActionedByPb: PocketBase;
    payload: Omit<TRuntimeSecretsCreatePayload, "userId">;
  };
}) => {
  const userRecord = await p.user.toBeActionedByPb
    .collection(usersCollectionName)
    .create(p.user.payload);

  const shouldAuthenticate = p.user.shouldAuthenticate ?? true;
  if (shouldAuthenticate) {
    await p.user.toBeActionedByPb
      .collection(usersCollectionName)
      .authWithPassword(p.user.payload.email, p.user.payload.password);
  }

  const runtimeSecretsRecord = await (() => {
    if (!p.runtimeSecrets) return undefined;
    return p.runtimeSecrets.toBeActionedByPb
      .collection(runtimeSecretsCollectionName)
      .create(
        runtimeSecretsPayloadBuilder.forCreateData({
          ...p.runtimeSecrets.payload,
          userId: userRecord.id,
        }),
      );
  })();

  return { userRecord, runtimeSecretsRecord };
};
