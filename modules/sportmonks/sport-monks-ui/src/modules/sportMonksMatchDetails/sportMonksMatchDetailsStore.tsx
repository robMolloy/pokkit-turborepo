import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect, useState } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsCollectionName,
  sportMonksMatchDetailsSchema,
  TSportMonksMatchDetails,
} from "./sportMonksMatchDetailsCollection";

const useInitSportMonksMatchDetailsStore = create<{
  data: TSportMonksMatchDetails[] | undefined | null;
  setData: (x: TSportMonksMatchDetails[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksMatchDetailsStore = () => {
  const initSportMonksMatchDetailsStore = useInitSportMonksMatchDetailsStore();
  const [isThrottled, setIsThrottled] = useState(false);
  const [unthrottledCopy, setUnthrottledCopy] = useState<
    TSportMonksMatchDetails[] | undefined | null
  >(initSportMonksMatchDetailsStore.data);

  useEffect(() => {
    if (!isThrottled) setUnthrottledCopy(initSportMonksMatchDetailsStore.data);
  }, [isThrottled, initSportMonksMatchDetailsStore.data]);

  return {
    ...initSportMonksMatchDetailsStore,
    data: isThrottled ? unthrottledCopy : initSportMonksMatchDetailsStore.data,
    throttle: () => setIsThrottled(true),
    unthrottle: () => setIsThrottled(false),
  };
};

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
