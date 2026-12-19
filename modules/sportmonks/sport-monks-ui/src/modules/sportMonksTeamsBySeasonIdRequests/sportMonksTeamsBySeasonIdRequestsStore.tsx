import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksTeamsBySeasonIdRequestSchema,
  sportMonksTeamsBySeasonIdRequestsCollectionName,
  TSportMonksTeamsBySeasonIdRequest,
} from "./sportMonksTeamsBySeasonIdRequestsCollection";

export const useSportMonksTeamsBySeasonIdRequestsStore = create<{
  data: TSportMonksTeamsBySeasonIdRequest[] | undefined | null;
  setData: (x: TSportMonksTeamsBySeasonIdRequest[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksTeamsBySeasonIdRequestsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksTeamsBySeasonIdRequestsStore = useSportMonksTeamsBySeasonIdRequestsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksTeamsBySeasonIdRequestsCollectionName,
      itemSchema: sportMonksTeamsBySeasonIdRequestSchema,
      onChange: (x) => sportMonksTeamsBySeasonIdRequestsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksTeamsBySeasonIdRequestsStoreSync.tsx:${/*LL*/ 39}`, {
          x,
        });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};
