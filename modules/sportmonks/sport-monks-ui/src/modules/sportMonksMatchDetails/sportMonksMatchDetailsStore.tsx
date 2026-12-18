import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsCollectionName,
  sportMonksMatchDetailsSchema,
  TSportMonksMatchDetails,
} from "./sportMonksMatchDetailsCollection";

export const useSportMonksMatchDetailsStore = create<{
  data: TSportMonksMatchDetails[] | undefined | null;
  bufferedData: TSportMonksMatchDetails[] | undefined | null;
  isThrottled: boolean;
  setData: (x: TSportMonksMatchDetails[] | undefined | null) => void;
  throttle: () => void;
  unthrottle: () => void;
}>()((set, get) => ({
  data: undefined,
  bufferedData: undefined,
  isThrottled: false,
  setData: (incoming) => {
    if (get().isThrottled) {
      set({ bufferedData: incoming });
      return;
    }
    set({ data: incoming });
  },
  throttle: () => set({ isThrottled: true }),
  unthrottle: () => {
    const { bufferedData, data } = get();
    set({
      isThrottled: false,
      data: bufferedData !== undefined ? bufferedData : data,
      bufferedData: undefined,
    });
  },
}));

export const useSportMonksMatchDetailsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsCollectionName,
      itemSchema: sportMonksMatchDetailsSchema,
      onChange: (x) => useSportMonksMatchDetailsStore.getState().setData(x),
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