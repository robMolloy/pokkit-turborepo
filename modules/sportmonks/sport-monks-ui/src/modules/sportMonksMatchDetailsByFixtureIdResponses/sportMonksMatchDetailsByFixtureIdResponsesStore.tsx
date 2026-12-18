import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsByFixtureIdResponseSchema,
  sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
  TSportMonksMatchDetailsByFixtureIdResponse,
} from "./sportMonksMatchDetailsByFixtureIdResponsesCollection";

const matchDetailsByFixtureIdResponsesSubscriptionThrottleRef: {
  throttle: (() => void) | null;
  unthrottle: (() => void) | null;
} = { throttle: null, unthrottle: null };

export const useSportMonksMatchDetailsByFixtureIdResponsesStore = create<{
  data: TSportMonksMatchDetailsByFixtureIdResponse[] | undefined | null;
  setData: (x: TSportMonksMatchDetailsByFixtureIdResponse[] | undefined | null) => void;
  throttleSubscription: () => void;
  unthrottleSubscription: () => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
  throttleSubscription: () =>
    matchDetailsByFixtureIdResponsesSubscriptionThrottleRef.throttle?.(),
  unthrottleSubscription: () =>
    matchDetailsByFixtureIdResponsesSubscriptionThrottleRef.unthrottle?.(),
}));

export const useSportMonksMatchDetailsByFixtureIdResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksMatchDetailsByFixtureIdResponsesStore =
    useSportMonksMatchDetailsByFixtureIdResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
      itemSchema: sportMonksMatchDetailsByFixtureIdResponseSchema,
      onChange: (x) => sportMonksMatchDetailsByFixtureIdResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailsByFixtureIdResponsesStoreSync.tsx:${/*LL*/ 39}`, {
          x,
        });
      },
    });

    unsubPromise.then((x) => {
      if (!x.success) return;
      matchDetailsByFixtureIdResponsesSubscriptionThrottleRef.throttle = x.throttle;
      matchDetailsByFixtureIdResponsesSubscriptionThrottleRef.unthrottle = x.unthrottle;
    });

    return () => {
      matchDetailsByFixtureIdResponsesSubscriptionThrottleRef.throttle = null;
      matchDetailsByFixtureIdResponsesSubscriptionThrottleRef.unthrottle = null;
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};