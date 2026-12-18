import z from "zod";
import PocketBase from "pocketbase";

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

type RecordListAction<T extends { id: string }> = {
  action: "create" | "update" | "delete";
  record: T;
};

const applyRecordListAction = <T extends { id: string }>(
  allRecords: T[],
  action: RecordListAction<T>,
) => {
  if (action.action === "create") return [...allRecords, action.record];
  if (action.action === "delete")
    return allRecords.filter((item) => item.id !== action.record.id);
  return allRecords.map((itm) => (itm.id === action.record.id ? action.record : itm));
};

const createSubscriptionThrottle = (p: { onFlush: () => void }) => {
  let throttleDepth = 0;

  return {
    throttle: () => {
      throttleDepth += 1;
    },
    unthrottle: () => {
      throttleDepth = Math.max(0, throttleDepth - 1);
      if (throttleDepth === 0) p.onFlush();
    },
    shouldNotify: () => throttleDepth === 0,
  };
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

export const smartSubscribeToAllRecords = async <T extends z.ZodSchema<{ id: string }>>(p: {
  pb: PocketBase;
  collectionName: string;
  itemSchema: T;
  onChange: (e: z.infer<T>[]) => void;
  onParsedItemFailedFn?: (x: unknown) => void;
}) => {
  const abortController = new AbortController();

  let allRecords: z.infer<T>[] = [];
  const subscriptionThrottle = createSubscriptionThrottle({
    onFlush: () => p.onChange([...allRecords]),
  });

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
    onChange: (x) => {
      allRecords = applyRecordListAction(allRecords, x);
      if (subscriptionThrottle.shouldNotify()) p.onChange([...allRecords]);
    },
    signal: abortController.signal,
    onParsedItemFailedFn: p.onParsedItemFailedFn,
  });

  const getAllRecordsResp = await getAllRecordsRespPromise;
  if (getAllRecordsResp.success) allRecords = getAllRecordsResp.data;

  p.onChange(allRecords);

  const subscribeResp = await subscribeRespPromise;

  const unsubscribe = () => {
    abortController.abort();
    subscribeResp.data?.then((unsub) => unsub());
  };

  return {
    ...subscribeResp,
    unsubscribe,
    throttle: subscriptionThrottle.throttle,
    unthrottle: subscriptionThrottle.unthrottle,
  };
};