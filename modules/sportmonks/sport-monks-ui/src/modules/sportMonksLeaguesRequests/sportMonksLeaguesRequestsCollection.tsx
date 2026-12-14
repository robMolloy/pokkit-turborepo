import { PocketBase } from "@/config/pocketbaseConfig";
import { smartSubscribeToAllRecords, useReactiveAuthStore } from "@repo/pokkit-auth";
import { useEffect } from "react";
import z from "zod";
import { create } from "zustand";

// const sportMonksLeaguesRequestsCollectionId = "pbc_1167727602";
export const sportMonksLeaguesRequestsCollectionName = "sportmonks_leagues_requests";

export const sportMonksLeaguesRequestSchema = z.object({
  id: z.string(),
  status: z.string(),
  raw_data: z.unknown(),
  created: z.string(),
  updated: z.string(),
});

export type TSportMonksLeaguesRequest = z.infer<typeof sportMonksLeaguesRequestSchema>;
