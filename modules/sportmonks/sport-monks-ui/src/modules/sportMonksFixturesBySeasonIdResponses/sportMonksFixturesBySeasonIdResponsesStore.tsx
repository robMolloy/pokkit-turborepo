import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksFixturesBySeasonIdResponseSchema,
  sportMonksFixturesBySeasonIdResponsesCollectionName,
  TSportMonksFixturesBySeasonIdResponse,
} from "./sportMonksFixturesBySeasonIdResponsesCollection";

export const useSportMonksFixturesBySeasonIdResponsesStore = create<{
  data: TSportMonksFixturesBySeasonIdResponse[] | undefined | null;
  setData: (x: TSportMonksFixturesBySeasonIdResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksFixturesBySeasonIdResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksFixturesBySeasonIdResponsesStore = useSportMonksFixturesBySeasonIdResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksFixturesBySeasonIdResponsesCollectionName,
      itemSchema: sportMonksFixturesBySeasonIdResponseSchema,
      onChange: (x) => sportMonksFixturesBySeasonIdResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksFixturesBySeasonIdResponsesStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};