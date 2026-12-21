import {
  useAuthMethodsListStore,
  useGlobalUserPermissionsStore,
  useGlobalUserPermissionStore,
  useUserRecordsStore,
  useUserStore,
} from "@repo/pokkit-auth";
import { Button, DisplayAnything } from "@repo/pokkit-components";
import { useConfigStore } from "@/modules/cleanExampleConfig/cleanExampleConfigStore";

const useStores = (indexedUseStores: Record<string, () => any>) => {
  const rtn: { [key: string]: any } = {};
  Object.entries(indexedUseStores).forEach(([key, useStore]) => {
    const store = useStore();
    const storeName = key.replace("use", "");

    return (rtn[storeName] = store);
  });
  return rtn;
};

const Page = () => {
  const cleanExampleConfigStore = useConfigStore();

  const stores = useStores({
    useCleanExampleConfigStore: useConfigStore,
    useUserStore,
    useUserRecordsStore,
    useGlobalUserPermissionStore,
    useGlobalUserPermissionsStore,
    useAuthMethodsListStore,
  });

  return (
    <div>
      <h1>Stores</h1>

      <Button onClick={cleanExampleConfigStore.toggleIsDev}>Toggle Is Dev</Button>

      <DisplayAnything title="" data={stores} hideFunctions={true} expandLevel={1} />
    </div>
  );
};

export default Page;
