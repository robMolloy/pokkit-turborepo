import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksMatchDetailsResponseSchema,
  sportMonksMatchDetailsResponsesCollectionName,
  TSportMonksMatchDetailsResponse,
} from "./sportMonksMatchDetailsResponsesCollection";

export const useSportMonksMatchDetailsResponsesStore = create<{
  data: TSportMonksMatchDetailsResponse[] | undefined | null;
  setData: (x: TSportMonksMatchDetailsResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksMatchDetailsResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksMatchDetailsResponsesStore = useSportMonksMatchDetailsResponsesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsResponsesCollectionName,
      itemSchema: sportMonksMatchDetailsResponseSchema,
      onChange: (x) => sportMonksMatchDetailsResponsesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailsResponsesStoreSync.tsx:${/*LL*/ 39}`, {
          x,
        });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};