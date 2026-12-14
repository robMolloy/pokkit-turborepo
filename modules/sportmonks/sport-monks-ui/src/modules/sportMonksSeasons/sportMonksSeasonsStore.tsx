import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksSeasonSchema,
  sportMonksSeasonsCollectionName,
  TSportMonksSeason,
} from "./sportMonksSeasonsCollection";

export const useSportMonksSeasonsStore = create<{
  data: TSportMonksSeason[] | undefined | null;
  setData: (x: TSportMonksSeason[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksSeasonsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksSeasonsStore = useSportMonksSeasonsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksSeasonsCollectionName,
      itemSchema: sportMonksSeasonSchema,
      onChange: (x) => sportMonksSeasonsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksSeasonsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};