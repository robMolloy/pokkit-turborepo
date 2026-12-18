import z from "zod";
import PocketBase from "pocketbase";
import {
  applyRecordCollectionAction,
  applyRecordCollectionActions,
  type RecordCollectionAction,
} from "./recordCollectionActions";

const getAllRecords = async <T extends z.ZodSchema>(p: {
  pb: PocketBase;
  collectionName: string;
  schema: T;
  onParsedItemFailedFn?: (x: unknown) => void;
  signal?: AbortSignal;
}) => {
  try {
    const resp = await p.pb.collection(p.collectionName).getFullList({ signal: p.signal });
    const validItems: z.infer<T>[] = [];
    resp.forEach((item) => {
      const parseResp = p.schema.safeParse(item);
      if (parseResp.success) validItems.push(parseResp.data);
      else p.onParsedItemFailedFn?.({ item, parseResp });
    });

    return { success: true, data: validItems } as const;
  } catch (e) {
    const error = e as { message: string };
    return { success: false, error } as const;
  }
};

export const subscribeToAllRecords = async <T extends z.ZodSchema>(p: {
  pb: PocketBase;
  collectionName: string;
  itemSchema: T;
  onChange: (e: { record: z.infer<T>; action: "create" | "update" | "delete" }) => void;
  onParsedItemFailedFn?: (x: unknown) => void;
  signal?: AbortSignal;
}) => {
  try {
    const unsub = p.pb.collection(p.collectionName).subscribe(
      "*",
      (e) => {
        const parseResp = p.itemSchema.safeParse(e.record);

        if (parseResp.success)
          p.onChange({
            action: e.action as "create" | "update" | "delete",
            record: parseResp.data,
          });
        else p.onParsedItemFailedFn?.({ item: e.record, parseResp });
      },
      { signal: p.signal },
    );

    return { success: true, data: unsub } as const;
  } catch (error) {
    return { success: false, error } as const;
  }
};

export type SmartSubscribeToAllRecordsControls = {
  throttle: () => void;
  unthrottle: () => void;
  isThrottled: () => boolean;
};

export const smartSubscribeToAllRecords = async <T extends z.ZodSchema<{ id: string }>>(p: {
  pb: PocketBase;
  collectionName: string;
  itemSchema: T;
  onChange: (e: z.infer<T>[]) => void;
  onParsedItemFailedFn?: (x: unknown) => void;
  /** Debounce time before calling `onChange` after record updates (initial load is not delayed). */
  onChangeDelayMs?: number;
}) => {
  type TRecord = z.infer<T>;
  type TAction = RecordCollectionAction<TRecord>;

  const abortController = new AbortController();

  let allRecords: TRecord[] = [];
  let isThrottled = false;
  const pendingActions: TAction[] = [];
  let notifyTimeout: ReturnType<typeof setTimeout> | undefined;

  const clearScheduledNotify = () => {
    if (notifyTimeout !== undefined) {
      clearTimeout(notifyTimeout);
      notifyTimeout = undefined;
    }
  };

  const notify = () => {
    clearScheduledNotify();
    p.onChange([...allRecords]);
  };

  const scheduleNotify = () => {
    if (isThrottled) return;

    const delayMs = p.onChangeDelayMs;
    if (delayMs !== undefined && delayMs > 0) {
      clearScheduledNotify();
      notifyTimeout = setTimeout(notify, delayMs);
      return;
    }

    notify();
  };

  const applySubscriptionAction = (action: TAction) => {
    if (isThrottled) {
      pendingActions.push(action);
      return;
    }

    allRecords = applyRecordCollectionAction(allRecords, action);
    scheduleNotify();
  };

  const getAllRecordsRespPromise = getAllRecords({
    pb: p.pb,
    collectionName: p.collectionName,
    schema: p.itemSchema,
    signal: abortController.signal,
    onParsedItemFailedFn: p.onParsedItemFailedFn,
  });

  const subscribeRespPromise = subscribeToAllRecords({
    pb: p.pb,
    collectionName: p.collectionName,
    itemSchema: p.itemSchema,
    onChange: (x) => applySubscriptionAction(x),
    signal: abortController.signal,
    onParsedItemFailedFn: p.onParsedItemFailedFn,
  });

  const getAllRecordsResp = await getAllRecordsRespPromise;
  if (getAllRecordsResp.success) allRecords = getAllRecordsResp.data;

  if (!isThrottled) p.onChange([...allRecords]);

  const subscribeResp = await subscribeRespPromise;

  const throttle = () => {
    isThrottled = true;
    clearScheduledNotify();
  };

  const unthrottle = () => {
    if (!isThrottled && pendingActions.length === 0) return;

    isThrottled = false;
    if (pendingActions.length > 0) {
      allRecords = applyRecordCollectionActions(allRecords, pendingActions.splice(0));
    }
    scheduleNotify();
  };

  const controls: SmartSubscribeToAllRecordsControls = {
    throttle,
    unthrottle,
    isThrottled: () => isThrottled,
  };

  const unsubscribe = () => {
    clearScheduledNotify();
    abortController.abort();
    subscribeResp.data?.then((unsub) => unsub());
  };

  return { ...subscribeResp, unsubscribe, ...controls };
};