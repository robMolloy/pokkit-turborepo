import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksStandingsRequestSchema,
  sportMonksStandingsRequestsCollectionName,
  TSportMonksStandingsRequest,
} from "./sportMonksStandingsRequestsCollection";

export const useSportMonksStandingsRequestsStore = create<{
  data: TSportMonksStandingsRequest[] | undefined | null;
  setData: (x: TSportMonksStandingsRequest[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksStandingsRequestsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksStandingsRequestsStore = useSportMonksStandingsRequestsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksStandingsRequestsCollectionName,
      itemSchema: sportMonksStandingsRequestSchema,
      onChange: (x) => sportMonksStandingsRequestsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksStandingsRequestsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};