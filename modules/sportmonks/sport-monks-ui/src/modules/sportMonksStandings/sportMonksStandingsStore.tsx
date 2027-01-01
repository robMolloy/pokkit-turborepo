import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksStandingSchema,
  sportMonksStandingsCollectionName,
  TSportMonksStanding,
} from "./sportMonksStandingsCollection";

export const useSportMonksStandingsStore = create<{
  data: TSportMonksStanding[] | undefined | null;
  setData: (x: TSportMonksStanding[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksStandingsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksStandingsStore = useSportMonksStandingsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksStandingsCollectionName,
      itemSchema: sportMonksStandingSchema,
      onChange: (x) => sportMonksStandingsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksStandingsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};

export const groupStandingsBySeasonId = (standings: TSportMonksStanding[]) => {
  const result: Record<number, TSportMonksStanding[]> = {};

  standings.forEach((standing) => {
    const seasonId = standing.sportmonks_season_id;
    result[seasonId] = [];
  });
  standings.forEach((standing) => {
    const seasonId = standing.sportmonks_season_id;
    result[seasonId]!.push(standing);
  });

  return result;
};
