import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksLeaguesRequestSchema,
  sportMonksLeaguesRequestsCollectionName,
  TSportMonksLeaguesRequest,
} from "./sportMonksLeaguesRequestsCollection";

export const useSportMonksLeaguesRequestsStore = create<{
  data: TSportMonksLeaguesRequest[] | undefined | null;
  setData: (x: TSportMonksLeaguesRequest[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksLeaguesRequestsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksLeaguesRequestsStore = useSportMonksLeaguesRequestsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksLeaguesRequestsCollectionName,
      itemSchema: sportMonksLeaguesRequestSchema,
      onChange: (x) => sportMonksLeaguesRequestsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksLeaguesRequestsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};
