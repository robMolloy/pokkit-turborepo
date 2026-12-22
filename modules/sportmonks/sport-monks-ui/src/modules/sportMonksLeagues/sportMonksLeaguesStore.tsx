import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksLeagueSchema,
  sportMonksLeaguesCollectionName,
  TSportMonksLeague,
} from "./sportMonksLeaguesCollection";

export const useSportMonksLeaguesStore = create<{
  data: TSportMonksLeague[] | undefined | null;
  setData: (x: TSportMonksLeague[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksLeaguesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksLeaguesStore = useSportMonksLeaguesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksLeaguesCollectionName,
      itemSchema: sportMonksLeagueSchema,
      onChange: (x) => sportMonksLeaguesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksLeaguesStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};

export const indexSportMonksLeagues = (leagues: TSportMonksLeague[]) => {
  const result: Record<string, TSportMonksLeague> = {};
  leagues.forEach((league) => (result[String(league.sportmonks_leagueId)] = league));
  return result;
};
