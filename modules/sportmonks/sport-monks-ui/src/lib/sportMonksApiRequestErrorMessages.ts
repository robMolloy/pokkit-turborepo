import { extractMessageFromPbError } from "@repo/pokkit-auth";

export const sportMonksApiRequestPermissionsErrorMessage =
  "Something went wrong, you may not have the correct permissions to perform this action";

export const getPocketBaseErrorStatus = (error: unknown) => {
  if (!error || typeof error !== "object") return undefined;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : undefined;
};

export const buildSportMonksApiRequestErrorMessages = (p: {
  error: unknown;
  messages: string[];
}) => {
  const messages = [...p.messages];
  const pbMessages = extractMessageFromPbError({ error: p.error });
  if (pbMessages) messages.push(...pbMessages);

  if (getPocketBaseErrorStatus(p.error) === 400) {
    messages.push(sportMonksApiRequestPermissionsErrorMessage);
  }

  return messages;
};