import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksStandingsResponseSchema,
  sportMonksStandingsResponsesCollectionName,
  TSportMonksStandingsResponse,
} from "./sportMonksStandingsResponsesCollection";

export const useSportMonksStandingsResponsesStore = create<{
  data: TSportMonksStandingsResponse[] | undefined | null;
  setData: (x: TSportMonksStandingsResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksStandingsResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksStandingsResponsesStore = useSportMonksStandingsResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksStandingsResponsesCollectionName,
      itemSchema: sportMonksStandingsResponseSchema,
      onChange: (x) => sportMonksStandingsResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksStandingsResponsesStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};