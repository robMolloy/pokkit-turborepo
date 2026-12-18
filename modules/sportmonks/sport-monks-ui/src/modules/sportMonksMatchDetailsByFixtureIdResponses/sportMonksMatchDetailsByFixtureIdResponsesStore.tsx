import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsByFixtureIdResponseSchema,
  sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
  TSportMonksMatchDetailsByFixtureIdResponse,
} from "./sportMonksMatchDetailsByFixtureIdResponsesCollection";

export const useSportMonksMatchDetailsByFixtureIdResponsesStore = create<{
  data: TSportMonksMatchDetailsByFixtureIdResponse[] | undefined | null;
  setData: (x: TSportMonksMatchDetailsByFixtureIdResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksMatchDetailsByFixtureIdResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksMatchDetailsByFixtureIdResponsesStore =
    useSportMonksMatchDetailsByFixtureIdResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
      itemSchema: sportMonksMatchDetailsByFixtureIdResponseSchema,
      onChange: (x) => sportMonksMatchDetailsByFixtureIdResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailsByFixtureIdResponsesStoreSync.tsx:${/*LL*/ 39}`, {
          x,
        });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};