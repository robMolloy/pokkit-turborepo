import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksFixtureSchema,
  sportMonksFixturesCollectionName,
  TSportMonksFixture,
} from "./sportMonksFixturesCollection";

export const useSportMonksFixturesStore = create<{
  data: TSportMonksFixture[] | undefined | null;
  setData: (x: TSportMonksFixture[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksFixturesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksFixturesStore = useSportMonksFixturesStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksFixturesCollectionName,
      itemSchema: sportMonksFixtureSchema,
      onChange: (x) => sportMonksFixturesStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksFixturesStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};

export const groupFixturesBySeasonId = (fixtures: TSportMonksFixture[]) => {
  const result: Record<string, TSportMonksFixture[]> = {};

  fixtures.forEach((fixture) => (result[String(fixture.sportmonks_season_id)] = []));
  fixtures.forEach((fixture) => result[String(fixture.sportmonks_season_id)]!.push(fixture));

  return result;
};
