import { describe, expect, it } from "vitest";
import { applyRecordCollectionAction, applyRecordCollectionActions } from "./recordCollectionActions";

type Item = { id: string; value: number };

describe("applyRecordCollectionAction", () => {
  const base: Item[] = [
    { id: "a", value: 1 },
    { id: "b", value: 2 },
  ];

  it("creates a record", () => {
    const next = applyRecordCollectionAction(base, {
      action: "create",
      record: { id: "c", value: 3 },
    });
    expect(next).toEqual([...base, { id: "c", value: 3 }]);
  });

  it("updates a record", () => {
    const next = applyRecordCollectionAction(base, {
      action: "update",
      record: { id: "b", value: 99 },
    });
    expect(next).toEqual([
      { id: "a", value: 1 },
      { id: "b", value: 99 },
    ]);
  });

  it("deletes a record", () => {
    const next = applyRecordCollectionAction(base, {
      action: "delete",
      record: { id: "a", value: 1 },
    });
    expect(next).toEqual([{ id: "b", value: 2 }]);
  });
});

describe("applyRecordCollectionActions", () => {
  it("replays queued actions in order", () => {
    const base: Item[] = [{ id: "a", value: 1 }];
    const next = applyRecordCollectionActions(base, [
      { action: "update", record: { id: "a", value: 2 } },
      { action: "create", record: { id: "b", value: 3 } },
      { action: "delete", record: { id: "a", value: 2 } },
    ]);
    expect(next).toEqual([{ id: "b", value: 3 }]);
  });
});