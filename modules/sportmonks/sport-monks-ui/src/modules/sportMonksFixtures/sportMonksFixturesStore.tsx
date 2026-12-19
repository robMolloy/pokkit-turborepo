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

  fixtures.forEach((fixture) => (result[fixture.season_id] = []));
  fixtures.forEach((fixture) => result[fixture.season_id]!.push(fixture));

  return result;
};

export const isFixtureOnLocalCalendarDay = (
  fixture: Pick<TSportMonksFixture, "starting_at">,
  day: Date,
) => {
  if (!fixture.starting_at) return false;
  const startingAt = new Date(fixture.starting_at);
  if (Number.isNaN(startingAt.getTime())) return false;

  return (
    startingAt.getFullYear() === day.getFullYear() &&
    startingAt.getMonth() === day.getMonth() &&
    startingAt.getDate() === day.getDate()
  );
};

export const filterFixturesForLocalCalendarDay = (fixtures: TSportMonksFixture[], day: Date) =>
  fixtures.filter((fixture) => isFixtureOnLocalCalendarDay(fixture, day));

export const sortFixturesByStartingAt = (fixtures: TSportMonksFixture[]) =>
  [...fixtures].sort((a, b) => {
    const aTime = a.starting_at ? new Date(a.starting_at).getTime() : Number.POSITIVE_INFINITY;
    const bTime = b.starting_at ? new Date(b.starting_at).getTime() : Number.POSITIVE_INFINITY;
    if (aTime !== bTime) return aTime - bTime;
    return a.fixture_name.localeCompare(b.fixture_name);
  });
