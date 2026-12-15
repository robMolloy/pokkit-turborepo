import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksLeaguesResponseSchema,
  sportMonksLeaguesResponsesCollectionName,
  TSportMonksLeaguesResponse,
} from "./sportMonksLeaguesResponsesCollection";

export const useSportMonksLeaguesResponsesStore = create<{
  data: TSportMonksLeaguesResponse[] | undefined | null;
  setData: (x: TSportMonksLeaguesResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksLeaguesResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksLeaguesResponsesStore = useSportMonksLeaguesResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksLeaguesResponsesCollectionName,
      itemSchema: sportMonksLeaguesResponseSchema,
      onChange: (x) => sportMonksLeaguesResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksLeaguesResponsesStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};
