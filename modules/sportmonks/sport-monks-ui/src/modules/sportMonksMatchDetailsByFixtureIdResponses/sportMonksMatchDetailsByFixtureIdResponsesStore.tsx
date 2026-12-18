import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import { createThrottledSetData } from "../sportMonksMatchDetails/createThrottledSetData";
import {
  sportMonksMatchDetailsByFixtureIdResponseSchema,
  sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
  TSportMonksMatchDetailsByFixtureIdResponse,
} from "./sportMonksMatchDetailsByFixtureIdResponsesCollection";

type TResponsesData = TSportMonksMatchDetailsByFixtureIdResponse[] | undefined | null;

let matchDetailsResponsesThrottledSetData!: ReturnType<typeof createThrottledSetData<TResponsesData>>;

export const useSportMonksMatchDetailsByFixtureIdResponsesStore = create<{
  data: TResponsesData;
  setData: (x: TResponsesData) => void;
  throttle: () => void;
  unthrottle: () => void;
}>()((set) => {
  matchDetailsResponsesThrottledSetData = createThrottledSetData<TResponsesData>(set);

  return {
    data: undefined,
    setData: matchDetailsResponsesThrottledSetData.setData,
    throttle: matchDetailsResponsesThrottledSetData.throttle,
    unthrottle: matchDetailsResponsesThrottledSetData.unthrottle,
  };
});

export const useSportMonksMatchDetailsByFixtureIdResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
      itemSchema: sportMonksMatchDetailsByFixtureIdResponseSchema,
      onChange: (x) =>
        useSportMonksMatchDetailsByFixtureIdResponsesStore.getState().setData(x),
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