export type RecordCollectionAction<T extends { id: string }> = {
  action: "create" | "update" | "delete";
  record: T;
};

export const applyRecordCollectionAction = <T extends { id: string }>(
  records: T[],
  action: RecordCollectionAction<T>,
): T[] => {
  if (action.action === "create") return [...records, action.record];
  if (action.action === "delete") return records.filter((item) => item.id !== action.record.id);
  return records.map((item) => (item.id === action.record.id ? action.record : item));
};

export const applyRecordCollectionActions = <T extends { id: string }>(
  records: T[],
  actions: RecordCollectionAction<T>[],
): T[] => actions.reduce((acc, action) => applyRecordCollectionAction(acc, action), records);