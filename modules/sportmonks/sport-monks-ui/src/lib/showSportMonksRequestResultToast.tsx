import { toast } from "sonner";
import { createToastProps } from "./createToastProps";

export type SportMonksRequestResult = {
  success: boolean;
  messages: string[];
  response?: unknown;
  error?: unknown;
};

const stringifyForToast = (value: unknown): string => {
  try {
    return JSON.stringify(
      value,
      (_key, val) => {
        if (val instanceof Error) {
          const extra: Record<string, unknown> = {};
          for (const key of Object.getOwnPropertyNames(val)) {
            if (key === "name" || key === "message" || key === "stack") continue;
            extra[key] = (val as unknown as Record<string, unknown>)[key];
          }
          return { name: val.name, message: val.message, ...extra };
        }
        return val;
      },
      2,
    );
  } catch {
    return JSON.stringify({ message: String(value) }, null, 2);
  }
};

export const showSportMonksRequestResultToast = (result: SportMonksRequestResult) => {
  if (result.success) {
    toast.success(...createToastProps(result.messages));
    return;
  }

  const [firstMessage, ...otherMessages] = result.messages;
  toast.error(firstMessage, {
    description: (
      <>
        {otherMessages.map((msg, index) => (
          <p key={index}>{msg}</p>
        ))}
        <pre className="mt-2 max-h-64 overflow-auto text-xs whitespace-pre-wrap break-all">
          {stringifyForToast(result)}
        </pre>
      </>
    ),
  });
};