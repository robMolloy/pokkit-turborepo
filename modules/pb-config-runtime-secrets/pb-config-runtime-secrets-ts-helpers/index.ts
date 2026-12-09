import fse from "fs-extra";
import { safeJsonParse } from "@repo/pokkit-utils";

export const pbConfigRuntimeSecretsCollectionName = "pb_config_runtime_secrets";

export const readSecretsFromFile = (p: { secretsFilePath: string }) => {
  const parsed = safeJsonParse(fse.readFileSync(p.secretsFilePath, "utf8"));

  if (!parsed.success) {
    throw new Error("secrets file is not valid JSON");
  }
  return parsed.data as Record<string, string>;
};
