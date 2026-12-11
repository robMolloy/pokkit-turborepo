import { envConfig } from "@/config/envConfig";
import { DisplayAnything } from "@repo/pokkit-components";

const Page = () => {
  return (
    <div>
      <h1>Env vars</h1>

      <DisplayAnything title="Env vars" data={envConfig} hideFunctions={true} expandLevel={1} />
    </div>
  );
};

export default Page;
