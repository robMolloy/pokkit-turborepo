import { createToastProps } from "@/lib/createToastProps";
import { useEffect, useRef } from "react";
import { toast } from "sonner";

type TSportMonksTerminalResponse = {
  id: string;
  status: "pending" | "running" | "success" | "failed";
};

export const useToastOnSportMonksTerminalResponses = (p: {
  responses: TSportMonksTerminalResponse[] | undefined | null;
  successMessage: string;
  failedMessage: string;
}) => {
  const seenTerminalKeysRef = useRef<Set<string>>(new Set());
  const isSkippingInitialSnapshotRef = useRef(true);

  useEffect(() => {
    const responses = p.responses;
    if (responses === undefined || responses === null) return;

    for (const response of responses) {
      if (response.status !== "success" && response.status !== "failed") continue;

      const terminalKey = `${response.id}:${response.status}`;
      if (seenTerminalKeysRef.current.has(terminalKey)) continue;
      seenTerminalKeysRef.current.add(terminalKey);

      if (isSkippingInitialSnapshotRef.current) continue;

      const messages =
        response.status === "success" ? [p.successMessage] : [p.failedMessage];
      const toastFn = response.status === "success" ? toast.success : toast.error;
      toastFn(...createToastProps(messages));
    }

    isSkippingInitialSnapshotRef.current = false;
  }, [p.failedMessage, p.responses, p.successMessage]);
};

export const toastSportMonksRequestResult = (p: { success: boolean; messages: string[] }) => {
  const toastFn = p.success ? toast.success : toast.error;
  toastFn(...createToastProps(p.messages));
};