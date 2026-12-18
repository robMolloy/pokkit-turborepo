import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import { useSportMonksMatchDetailsByFixtureIdResponsesStore } from "../sportMonksMatchDetailsByFixtureIdResponses/sportMonksMatchDetailsByFixtureIdResponsesStore";
import { TSportMonksMatchDetailsByFixtureIdResponse } from "../sportMonksMatchDetailsByFixtureIdResponses/sportMonksMatchDetailsByFixtureIdResponsesCollection";
import { createThrottledSetData } from "./createThrottledSetData";
import {
  sportMonksMatchDetailsCollectionName,
  sportMonksMatchDetailsSchema,
  TSportMonksMatchDetails,
} from "./sportMonksMatchDetailsCollection";

type TMatchDetailsData = TSportMonksMatchDetails[] | undefined | null;

const countSettledResponses = (responses: TSportMonksMatchDetailsByFixtureIdResponse[] | undefined) =>
  (responses ?? []).filter((response) => response.status !== "pending").length;

let matchDetailsThrottledSetData!: ReturnType<typeof createThrottledSetData<TMatchDetailsData>>;

export const useSportMonksMatchDetailsStore = create<{
  data: TMatchDetailsData;
  setData: (x: TMatchDetailsData) => void;
  throttle: () => void;
  unthrottle: () => void;
  waitForBulkSettled: (p: { fixtureCount: number; timeoutMs?: number }) => Promise<void>;
}>()((set) => {
  matchDetailsThrottledSetData = createThrottledSetData<TMatchDetailsData>(set);

  return {
    data: undefined,
    setData: matchDetailsThrottledSetData.setData,
    throttle: () => {
      matchDetailsThrottledSetData.throttle();
      useSportMonksMatchDetailsByFixtureIdResponsesStore.getState().throttle();
    },
    unthrottle: () => {
      useSportMonksMatchDetailsByFixtureIdResponsesStore.getState().unthrottle();
      matchDetailsThrottledSetData.unthrottle();
    },
    waitForBulkSettled: ({ fixtureCount, timeoutMs = 300_000 }) =>
      waitForBulkSettled({ fixtureCount, timeoutMs }),
  };
});

const waitForBulkSettled = (p: { fixtureCount: number; timeoutMs: number }) =>
  new Promise<void>((resolve, reject) => {
    const responsesStore = useSportMonksMatchDetailsByFixtureIdResponsesStore;
    const startedAt = Date.now();
    const initialSettledCount = countSettledResponses(responsesStore.getState().data ?? undefined);
    const targetSettledCount = initialSettledCount + p.fixtureCount;

    let unsubResponses: (() => void) | undefined;

    const cleanup = () => {
      unsubResponses?.();
    };

    const check = () => {
      if (Date.now() - startedAt > p.timeoutMs) {
        cleanup();
        reject(new Error("Timed out waiting for match details bulk pipeline"));
        return;
      }

      const responses = responsesStore.getState().data ?? [];
      const hasPendingResponse = responses.some((response) => response.status === "pending");
      const settledCount = countSettledResponses(responses);

      if (!hasPendingResponse && settledCount >= targetSettledCount) {
        cleanup();
        resolve();
      }
    };

    unsubResponses = responsesStore.subscribe(check);
    check();
  });

export const useSportMonksMatchDetailsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsCollectionName,
      itemSchema: sportMonksMatchDetailsSchema,
      onChange: (x) => useSportMonksMatchDetailsStore.getState().setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};

export const indexSportMonksMatchDetailsByFixtureId = (matchDetails: TSportMonksMatchDetails[]) => {
  const result: Record<string, TSportMonksMatchDetails> = {};
  matchDetails.forEach((detail) => (result[detail.fixture_id] = detail));
  return result;
};
