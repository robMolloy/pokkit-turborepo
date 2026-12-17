import { PocketBase } from "@/config/pocketbaseConfig";
import {
  smartSubscribeToAllRecords,
  subscribeToAllRecords,
  useReactiveAuthStore,
} from "@repo/pokkit-auth";
import { useEffect, useRef } from "react";
import { create } from "zustand";
import { createSportMonksMatchDetailFromSuccessfulResponse } from "../sportMonksMatchDetails/sportMonksMatchDetailsApi";
import {
  sportMonksMatchDetailsByFixtureIdResponseSchema,
  sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
  TSportMonksMatchDetailsByFixtureIdResponse,
} from "./sportMonksMatchDetailsByFixtureIdResponsesCollection";

export const useSportMonksMatchDetailsByFixtureIdResponsesStore = create<{
  data: TSportMonksMatchDetailsByFixtureIdResponse[] | undefined | null;
  setData: (x: TSportMonksMatchDetailsByFixtureIdResponse[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

const handleSuccessfulMatchDetailsResponse = async (p: {
  pb: PocketBase;
  response: TSportMonksMatchDetailsByFixtureIdResponse;
}) => {
  const result = await createSportMonksMatchDetailFromSuccessfulResponse({
    pb: p.pb,
    response: p.response,
  });

  if (!result.success && !("skipped" in result && result.skipped)) {
    console.log(`sportMonksMatchDetailsByFixtureIdResponsesStore.tsx:${/*LL*/ 37}`, { result });
  }
};

export const useSportMonksMatchDetailsByFixtureIdResponsesStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksMatchDetailsByFixtureIdResponsesStore =
    useSportMonksMatchDetailsByFixtureIdResponsesStore();
  const processedSuccessfulResponseIds = useRef(new Set<string>());

  const maybeCreateMatchDetail = (response: TSportMonksMatchDetailsByFixtureIdResponse) => {
    if (response.status !== "success") return;
    if (processedSuccessfulResponseIds.current.has(response.id)) return;
    processedSuccessfulResponseIds.current.add(response.id);
    void handleSuccessfulMatchDetailsResponse({ pb: p.pb, response });
  };

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
      itemSchema: sportMonksMatchDetailsByFixtureIdResponseSchema,
      onChange: (responses) => sportMonksMatchDetailsByFixtureIdResponsesStore.setData(responses),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailsByFixtureIdResponsesStoreSync.tsx:${/*LL*/ 62}`, {
          x,
        });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);

  useEffect(() => {
    const abortController = new AbortController();

    const subscribePromise = subscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksMatchDetailsByFixtureIdResponsesCollectionName,
      itemSchema: sportMonksMatchDetailsByFixtureIdResponseSchema,
      signal: abortController.signal,
      onChange: (event) => {
        if (event.action === "delete") return;
        maybeCreateMatchDetail(event.record);
      },
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksMatchDetailsByFixtureIdResponsesStoreSync.tsx:${/*LL*/ 84}`, {
          x,
        });
      },
    });

    return () => {
      abortController.abort();
      subscribePromise.then((resp) => {
        if (resp.success) void resp.data();
      });
    };
  }, [reactiveAuthStore?.record.id]);
};