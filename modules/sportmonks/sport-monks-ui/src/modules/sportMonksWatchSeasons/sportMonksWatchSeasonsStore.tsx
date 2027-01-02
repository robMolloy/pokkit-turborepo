import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksWatchSeasonSchema,
  sportMonksWatchSeasonsCollectionName,
  TSportMonksWatchSeason,
} from "./sportMonksWatchSeasonsCollection";

export const useSportMonksWatchSeasonsStore = create<{
  data: TSportMonksWatchSeason[] | undefined | null;
  setData: (x: TSportMonksWatchSeason[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksWatchSeasonsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksWatchSeasonsStore = useSportMonksWatchSeasonsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksWatchSeasonsCollectionName,
      itemSchema: sportMonksWatchSeasonSchema,
      onChange: (x) => sportMonksWatchSeasonsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksWatchSeasonsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};