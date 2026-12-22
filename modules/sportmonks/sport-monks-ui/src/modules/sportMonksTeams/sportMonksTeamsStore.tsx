import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import { create } from "zustand";
import {
  sportMonksTeamSchema,
  sportMonksTeamsCollectionName,
  TSportMonksTeam,
} from "./sportMonksTeamsCollection";

export const useSportMonksTeamsStore = create<{
  data: TSportMonksTeam[] | undefined | null;
  setData: (x: TSportMonksTeam[] | undefined | null) => void;
}>()((set) => ({
  data: undefined,
  setData: (data) => set(() => ({ data })),
}));

export const useSportMonksTeamsStoreSync = (p: { pb: PocketBase }) => {
  const reactiveAuthStore = useReactiveAuthStore();
  const sportMonksTeamsStore = useSportMonksTeamsStore();

  useEffect(() => {
    const unsubPromise = smartSubscribeToAllRecords({
      pb: p.pb,
      collectionName: sportMonksTeamsCollectionName,
      itemSchema: sportMonksTeamSchema,
      onChange: (x) => sportMonksTeamsStore.setData(x),
      onParsedItemFailedFn: (x) => {
        console.log(`useSportMonksTeamsStoreSync.tsx:${/*LL*/ 39}`, { x });
      },
    });

    return () => {
      unsubPromise.then((x) => x.unsubscribe());
    };
  }, [reactiveAuthStore?.record.id]);
};

/** Index teams by Sport Monks team id (`team_id`). */
export const indexSportMonksTeamsById = (teams: TSportMonksTeam[]) => {
  const result: Record<string, TSportMonksTeam> = {};
  teams.forEach((team) => {
    result[team.team_id] = team;
    const asNumber = Number(team.team_id);
    if (!Number.isNaN(asNumber)) {
      result[String(asNumber)] = team;
    }
  });
  return result;
};

export const indexSportMonksTeamsByTeamId = indexSportMonksTeamsById;