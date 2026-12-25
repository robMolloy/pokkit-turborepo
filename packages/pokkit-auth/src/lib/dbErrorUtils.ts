import z from "zod";

const outerSchema = z.record(z.string(), z.unknown());
const innerSchema = outerSchema;
const messageObjSchema = z.object({ message: z.string() });
const errorSchema = z.object({
  message: z.string().optional(),
  response: z.object({
    data: outerSchema.transform((outerObj) => {
      const messages: string[] = [];

      Object.values(outerObj)
        .map((innerObj) => {
          const innerParsed = innerSchema.safeParse(innerObj);
          return innerParsed.success ? innerParsed.data : null;
        })
        .filter((val) => !!val)
        .map((innerObj) => {
          return Object.values(innerObj)
            .map((messageObj) => {
              const messageObjParsed = messageObjSchema.safeParse(messageObj);
              return messageObjParsed.success ? messageObjParsed.data : null;
            })
            .filter((val) => !!val);
        })
        .forEach((outerValue) => {
          outerValue.forEach((messageObj) => {
            messages.push(messageObj.message);
          });
        });

      return { messages };
    }),
  }),
});

const pocketBasePermissionsErrorMessage =
  "Something went wrong, you may not have the correct permissions to perform this action";

export const getPocketBaseErrorStatus = (error: unknown) => {
  if (!error || typeof error !== "object") return undefined;
  const status = (error as { status?: unknown }).status;
  return typeof status === "number" ? status : undefined;
};

export const extractMessageFromPbError = (p: { error: unknown }) => {
  const parsed = errorSchema.safeParse(p.error);

  const messages: string[] = [];
  if (parsed.success) {
    const initMessages = parsed.data.response.data.messages;
    const messageAsArray = parsed.data.message ? [parsed.data.message] : [];
    messages.push(...messageAsArray, ...initMessages);
  }

  if (getPocketBaseErrorStatus(p.error) === 400) {
    messages.push(pocketBasePermissionsErrorMessage);
  }

  if (messages.length === 0) return;
  return messages;
};
