import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsCollectionName,
  sportMonksMatchDetailsSchema,
  TSportMonksMatchDetails,
} from "./sportMonksMatchDetailsCollection";

type TMatchDetailsData = TSportMonksMatchDetails[] | undefined | null;

let isThrottled = false;
let pendingDataWhileThrottled: TMatchDetailsData | undefined;

export const useSportMonksMatchDetailsStore = create<{
  data: TMatchDetailsData;
  setData: (x: TMatchDetailsData) => void;
  throttle: () => void;
  unthrottle: () => void;
}>()((set) => ({
  data: undefined,
  setData: (incoming) => {
    if (isThrottled) {
      pendingDataWhileThrottled = incoming;
      return;
    }
    set({ data: incoming });
  },
  throttle: () => {
    isThrottled = true;
    pendingDataWhileThrottled = undefined;
  },
  unthrottle: () => {
    isThrottled = false;
    const pending = pendingDataWhileThrottled;
    pendingDataWhileThrottled = undefined;
    if (pending !== undefined) set({ data: pending });
  },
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