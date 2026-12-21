import { create } from "zustand";
import z from "zod";
import { envConfig } from "@/config/envConfig";

export const configDataSchema = z.object({
  isDev: z.boolean(),
});

export type TConfigData = z.infer<typeof configDataSchema>;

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
  const initConfigStore = useInitConfigStore();
  return {
    ...initConfigStore,
    toggleIsDev: () =>
      initConfigStore.setData({
        ...initConfigStore.data,
        isDev: !initConfigStore.data?.isDev,
      }),
  };
};