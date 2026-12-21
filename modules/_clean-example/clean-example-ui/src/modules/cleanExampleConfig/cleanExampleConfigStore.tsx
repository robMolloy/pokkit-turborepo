import { create } from "zustand";
import z from "zod";
import { envConfig } from "@/config/envConfig";

export const cleanExampleConfigDataSchema = z.object({
  isDev: z.boolean(),
});

export type TConfigData = z.infer<typeof cleanExampleConfigDataSchema>;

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
  const initCleanExampleConfigStore = useInitConfigStore();
  return {
    ...initCleanExampleConfigStore,
    toggleIsDev: () =>
      initCleanExampleConfigStore.setData({
        ...initCleanExampleConfigStore.data,
        isDev: !initCleanExampleConfigStore.data?.isDev,
      }),
  };
};