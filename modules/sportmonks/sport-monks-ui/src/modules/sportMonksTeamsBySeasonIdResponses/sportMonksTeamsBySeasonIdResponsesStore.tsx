import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksTeamsBySeasonIdResponseSchema,
  sportMonksTeamsBySeasonIdResponsesCollectionName,
  TSportMonksTeamsBySeasonIdResponse,
} from "./sportMonksTeamsBySeasonIdResponsesCollection";

export const useSportMonksTeamsBySeasonIdResponsesStore = create<{
  data: TSportMonksTeamsBySeasonIdResponse[] | undefined | null;
  setData: (x: TSportMonksTeamsBySeasonIdResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksTeamsBySeasonIdResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksTeamsBySeasonIdResponsesStore = useSportMonksTeamsBySeasonIdResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksTeamsBySeasonIdResponsesCollectionName,
      itemSchema: sportMonksTeamsBySeasonIdResponseSchema,
      onChange: (x) => sportMonksTeamsBySeasonIdResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksTeamsBySeasonIdResponsesStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};