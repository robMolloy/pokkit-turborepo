import { create } from "zustand";
import z from "zod";

export const sportMonksConfigDataSchema = z.object({
  isDev: z.boolean(),
});

export type TSportMonksConfigData = z.infer<typeof sportMonksConfigDataSchema>;

const defaultSportMonksConfigData: TSportMonksConfigData = {
  isDev: import.meta.env.DEV,
};

export const useSportMonksConfigStore = create<{
  data: TSportMonksConfigData | undefined | null;
  setData: (x: TSportMonksConfigData | undefined | null) => void;
}>()((set) => ({
  data: defaultSportMonksConfigData,
  setData: (data) => set(() => ({ data })),
}));