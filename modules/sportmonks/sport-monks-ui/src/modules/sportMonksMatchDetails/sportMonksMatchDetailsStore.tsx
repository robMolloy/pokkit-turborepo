import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsCollectionName,
  sportMonksMatchDetailsSchema,
  TSportMonksMatchDetails,
} from "./sportMonksMatchDetailsCollection";

const matchDetailsSubscriptionThrottleRef: {
  throttle: (() => void) | null;
  unthrottle: (() => void) | null;
} = { throttle: null, unthrottle: null };

type TSportMonksMatchDetailsStoreData = TSportMonksMatchDetails[] | undefined | null;

export const useSportMonksMatchDetailsStore = create<{
  data: TSportMonksMatchDetailsStoreData;
  setData: (x: TSportMonksMatchDetailsStoreData) => void;
  throttle: () => void;
  unthrottle: () => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
  throttle: () => matchDetailsSubscriptionThrottleRef.throttle?.(),
  unthrottle: () => matchDetailsSubscriptionThrottleRef.unthrottle?.(),
}));

export const useSportMonksMatchDetailsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksMatchDetailsStore = useSportMonksMatchDetailsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsCollectionName,
      itemSchema: sportMonksMatchDetailsSchema,
      onChange: (x) => sportMonksMatchDetailsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    unsubPromise.then((x) => {
      if (!x.success) return;
      matchDetailsSubscriptionThrottleRef.throttle = x.throttle;
      matchDetailsSubscriptionThrottleRef.unthrottle = x.unthrottle;
    });

    return () => {
      matchDetailsSubscriptionThrottleRef.throttle = null;
      matchDetailsSubscriptionThrottleRef.unthrottle = null;
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};

export const indexSportMonksMatchDetailsByFixtureId = (matchDetails: TSportMonksMatchDetails[]) => {
  const result: Record<string, TSportMonksMatchDetails> = {};
  matchDetails.forEach((detail) => (result[detail.fixture_id] = detail));
  return result;
};