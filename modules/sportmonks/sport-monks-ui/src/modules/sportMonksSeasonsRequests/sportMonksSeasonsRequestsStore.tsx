import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksSeasonsRequestSchema,
  sportMonksSeasonsRequestsCollectionName,
  TSportMonksSeasonsRequest,
} from "./sportMonksSeasonsRequestsCollection";

export const useSportMonksSeasonsRequestsStore = create<{
  data: TSportMonksSeasonsRequest[] | undefined | null;
  setData: (x: TSportMonksSeasonsRequest[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksSeasonsRequestsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksSeasonsRequestsStore = useSportMonksSeasonsRequestsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksSeasonsRequestsCollectionName,
      itemSchema: sportMonksSeasonsRequestSchema,
      onChange: (x) => sportMonksSeasonsRequestsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksSeasonsRequestsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};