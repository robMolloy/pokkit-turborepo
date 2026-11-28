import type PocketBase from "pocketbase";
import { describe, expect, it, vi } from "vitest";
import {
  authDefaultSuperuserWithEmailAndPassword,
  superuserEmail,
  superuserPassword,
  superusersCollectionName,
} from "./index";

describe("add-default-superuser-pb-ts-helpers", () => {
  it("exports default superuser credentials in sync with the Go plugin", () => {
    expect(superuserEmail).toBe("admin@admin.com");
    expect(superuserPassword).toBe("admin@admin.com");
  });

  it("exports superusersCollectionName", () => {
    expect(superusersCollectionName).toBe("_superusers");
  });

  it("authDefaultSuperuserWithEmailAndPassword authenticates with default credentials", async () => {
    const authResponse = { token: "test-token", record: { id: "su1" } };
    const authWithPassword = vi.fn().mockResolvedValue(authResponse);
    const pb = {
      collection: vi.fn((name: string) => {
        expect(name).toBe(superusersCollectionName);
        return { authWithPassword };
      }),
    } as unknown as PocketBase;

    const result = await authDefaultSuperuserWithEmailAndPassword({ pb });

    expect(pb.collection).toHaveBeenCalledOnce();
    expect(pb.collection).toHaveBeenCalledWith(superusersCollectionName);
    expect(authWithPassword).toHaveBeenCalledOnce();
    expect(authWithPassword).toHaveBeenCalledWith(superuserEmail, superuserPassword);
    expect(result).toBe(authResponse);
  });
});