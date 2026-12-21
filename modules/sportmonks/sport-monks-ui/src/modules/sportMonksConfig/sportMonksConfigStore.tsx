import { create } from "zustand";
import z from "zod";
import { envConfig } from "@/config/envConfig";

export const sportMonksConfigDataSchema = z.object({
  isDev: z.boolean(),
});

export type TConfigData = z.infer<typeof sportMonksConfigDataSchema>;

const useInitConfigStore = create<{
  data: TConfigData;
  setData: (x: TConfigData) => void;
}>()((set) => ({
  data: {
    isDev: envConfig.VITE_APP_INIT_IS_DEV ?? false,
  },
  setData: (data) => set(() => ({ data })),
}));

export const useConfigStore = () => {
  const initSportMonksConfigStore = useInitConfigStore();
  return {
    ...initSportMonksConfigStore,
    toggleIsDev: () =>
      initSportMonksConfigStore.setData({
        ...initSportMonksConfigStore.data,
        isDev: !initSportMonksConfigStore.data?.isDev,
      }),
  };
};
