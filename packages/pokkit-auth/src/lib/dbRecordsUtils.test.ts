import { describe, expect, it, vi } from "vitest";
import z from "zod";
import { smartSubscribeToAllRecords } from "./dbRecordsUtils";

const itemSchema = z.object({ id: z.string(), value: z.string() });

describe("smartSubscribeToAllRecords throttle", () => {
  it("defers onChange while throttled and flushes on unthrottle", async () => {
    const onChange = vi.fn();
    let subscribeHandler:
      | ((e: { action: string; record: { id: string; value: string } }) => void)
      | undefined;

    const pb = {
      collection: () => ({
        getFullList: vi.fn().mockResolvedValue([{ id: "1", value: "initial" }]),
        subscribe: vi.fn(async (_topic, handler) => {
          subscribeHandler = handler;
          return vi.fn();
        }),
      }),
    };

    const resp = await smartSubscribeToAllRecords({
      pb: pb as never,
      collectionName: "items",
      itemSchema,
      onChange,
    });

    expect(resp.success).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith([{ id: "1", value: "initial" }]);

    resp.throttle();
    subscribeHandler?.({ action: "update", record: { id: "1", value: "updated" } });
    subscribeHandler?.({ action: "create", record: { id: "2", value: "new" } });

    expect(onChange).toHaveBeenCalledTimes(1);

    resp.unthrottle();

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith([
      { id: "1", value: "updated" },
      { id: "2", value: "new" },
    ]);
  });

  it("supports nested throttle calls", async () => {
    const onChange = vi.fn();
    let subscribeHandler:
      | ((e: { action: string; record: { id: string; value: string } }) => void)
      | undefined;

    const pb = {
      collection: () => ({
        getFullList: vi.fn().mockResolvedValue([]),
        subscribe: vi.fn(async (_topic, handler) => {
          subscribeHandler = handler;
          return vi.fn();
        }),
      }),
    };

    const resp = await smartSubscribeToAllRecords({
      pb: pb as never,
      collectionName: "items",
      itemSchema,
      onChange,
    });

    resp.throttle();
    resp.throttle();
    subscribeHandler?.({ action: "create", record: { id: "1", value: "a" } });

    resp.unthrottle();
    expect(onChange).toHaveBeenCalledTimes(1);

    resp.unthrottle();
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith([{ id: "1", value: "a" }]);
  });
});