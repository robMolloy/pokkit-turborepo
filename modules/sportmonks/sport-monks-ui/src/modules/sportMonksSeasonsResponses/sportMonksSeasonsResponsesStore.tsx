import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksSeasonsResponseSchema,
  sportMonksSeasonsResponsesCollectionName,
  TSportMonksSeasonsResponse,
} from "./sportMonksSeasonsResponsesCollection";

export const useSportMonksSeasonsResponsesStore = create<{
  data: TSportMonksSeasonsResponse[] | undefined | null;
  setData: (x: TSportMonksSeasonsResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksSeasonsResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksSeasonsResponsesStore = useSportMonksSeasonsResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksSeasonsResponsesCollectionName,
      itemSchema: sportMonksSeasonsResponseSchema,
      onChange: (x) => sportMonksSeasonsResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksSeasonsResponsesStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};