import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsCollectionName,
  sportMonksMatchDetailsSchema,
  TSportMonksMatchDetails,
} from "./sportMonksMatchDetailsCollection";

type TSportMonksMatchDetailsStoreData = TSportMonksMatchDetails[] | undefined | null;
export const useSportMonksMatchDetailsStore = create<{
  data: TSportMonksMatchDetailsStoreData;
  setData: (x: TSportMonksMatchDetailsStoreData) => void;
  isThrottled: boolean;
  throttledData: TSportMonksMatchDetailsStoreData;
  throttle: () => void;
  unthrottle: () => void;
}>()((set, get) => ({
  data: undefined,
  getData: () => (get().isThrottled ? get().throttledData : get().data),
  setData: (data) => set(() => (get().isThrottled ? { data, unthrottledData: data } : { data })),
  isThrottled: false,
  throttledData: undefined,
  throttle: () => set(() => ({ isThrottled: true })),
  unthrottle: () => set(() => ({ isThrottled: false })),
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

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};

export const indexSportMonksMatchDetailsByFixtureId = (matchDetails: TSportMonksMatchDetails[]) => {
  const result: Record<string, TSportMonksMatchDetails> = {};
  matchDetails.forEach((detail) => (result[detail.fixture_id] = detail));
  return result;
};
