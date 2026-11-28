import {
  truncatePbCollections,
  getPbFilePath,
  getPbServeUrl,
  killPbInstance,
  servePb,
  upsertPbAdminCredentialsFromCli,
} from "@repo/pokkit-testing";
import {
  authDefaultSuperuserWithEmailAndPassword,
  superuserEmail,
  superuserPassword,
  superusersCollectionName,
} from "add-default-superuser-pb-ts-helpers";
import fse from "fs-extra";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { PocketBase } from "../config/pocketbaseConfig";
import { sourceTestBuildDirPath } from "./_constants";
import { testsMetadata } from "./_testsMetadata";

const testMetadata = testsMetadata.authDefaultSuperuserWithEmailAndPassword;
const testSuiteName = testMetadata.name;

const pbPortNumber = testMetadata.portNumber;
const pbDirPath = `_sandboxes/${testSuiteName}`;
const pbFilePath = getPbFilePath({ pbDirPath });
const pbServeUrl = getPbServeUrl({ pbPortNumber });

const createPbConnection = () => new PocketBase(pbServeUrl);

describe("authDefaultSuperuserWithEmailAndPassword", () => {
  beforeAll(async () => {
    await killPbInstance({ pbPortNumber });

    fse.removeSync(pbDirPath);
    fse.copySync(sourceTestBuildDirPath, pbDirPath);

    await servePb({ pbFilePath, pbPortNumber, logFilePath: `_logs/${testSuiteName}` });

    await upsertPbAdminCredentialsFromCli({ pbFilePath, superuserEmail, superuserPassword });
  });

  afterAll(async () => {
    killPbInstance({ pbPortNumber });
    await fse.remove(pbDirPath);
  });

  beforeEach(async () => {
    await truncatePbCollections({
      pbPortNumber,
      superuserEmail,
      superuserPassword,
      ignoreCollections: [superusersCollectionName],
    });
  });

  it("is connection healthy", async () => {
    const pb = createPbConnection();
    const isHealthy = await pb.health.check();
    expect(isHealthy.code).toBe(200);
  });

  it("allow auth: default superuser via authDefaultSuperuserWithEmailAndPassword", async () => {
    const pb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb });
    expect(pb.authStore.isValid).toBe(true);
    expect(pb.authStore.record?.email).toBe(superuserEmail);
  });

  it("deny auth: when default superuser record is absent", async () => {
    const superuserPb = createPbConnection();
    await authDefaultSuperuserWithEmailAndPassword({ pb: superuserPb });

    await superuserPb.collection(superusersCollectionName).create({
      email: "backup-superuser@example.com",
      password: "backup-superuser@example.com",
      passwordConfirm: "backup-superuser@example.com",
    });

    const defaultSuperuser = await superuserPb
      .collection(superusersCollectionName)
      .getFirstListItem(`email = "${superuserEmail}"`);
    await superuserPb.collection(superusersCollectionName).delete(defaultSuperuser.id);

    const unauthedPb = createPbConnection();
    await expect(authDefaultSuperuserWithEmailAndPassword({ pb: unauthedPb })).rejects.toThrow();
    expect(unauthedPb.authStore.isValid).toBe(false);
  });
});