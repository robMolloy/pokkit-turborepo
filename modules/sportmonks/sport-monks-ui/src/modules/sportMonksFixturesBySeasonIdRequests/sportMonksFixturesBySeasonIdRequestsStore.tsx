import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksFixturesBySeasonIdRequestSchema,
  sportMonksFixturesBySeasonIdRequestsCollectionName,
  TSportMonksFixturesBySeasonIdRequest,
} from "./sportMonksFixturesBySeasonIdRequestsCollection";

export const useSportMonksFixturesBySeasonIdRequestsStore = create<{
  data: TSportMonksFixturesBySeasonIdRequest[] | undefined | null;
  setData: (x: TSportMonksFixturesBySeasonIdRequest[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksFixturesBySeasonIdRequestsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksFixturesBySeasonIdRequestsStore = useSportMonksFixturesBySeasonIdRequestsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksFixturesBySeasonIdRequestsCollectionName,
      itemSchema: sportMonksFixturesBySeasonIdRequestSchema,
      onChange: (x) => sportMonksFixturesBySeasonIdRequestsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksFixturesBySeasonIdRequestsStoreSync.tsx:${/*LL*/ 39}`, {
          x,
        });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};