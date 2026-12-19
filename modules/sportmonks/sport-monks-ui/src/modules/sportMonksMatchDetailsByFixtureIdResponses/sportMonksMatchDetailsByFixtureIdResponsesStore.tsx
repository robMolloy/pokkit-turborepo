import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailSingularResponseSchema,
  sportMonksMatchDetailSingularResponsesCollectionName,
  TSportMonksMatchDetailSingularResponse,
} from "./sportMonksMatchDetailsByFixtureIdResponsesCollection";

export const useSportMonksMatchDetailSingularResponsesStore = create<{
  data: TSportMonksMatchDetailSingularResponse[] | undefined | null;
  setData: (x: TSportMonksMatchDetailSingularResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksMatchDetailSingularResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksMatchDetailSingularResponsesStore =
    useSportMonksMatchDetailSingularResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailSingularResponsesCollectionName,
      itemSchema: sportMonksMatchDetailSingularResponseSchema,
      onChange: (x) => sportMonksMatchDetailSingularResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailSingularResponsesStoreSync.tsx:${/*LL*/ 39}`, {
          x,
        });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};