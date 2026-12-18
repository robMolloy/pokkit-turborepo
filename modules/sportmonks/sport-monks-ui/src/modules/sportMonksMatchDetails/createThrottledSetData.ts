export const createThrottledSetData = <T>(set: (partial: { data: T }) => void) => {
  let isThrottled = false;
  let pending: T | undefined;

  return {
    setData: (incoming: T) => {
      if (isThrottled) {
        pending = incoming;
        return;
      }
      set({ data: incoming });
    },
    throttle: () => {
      isThrottled = true;
      pending = undefined;
    },
    unthrottle: () => {
      isThrottled = false;
      const next = pending;
      pending = undefined;
      if (next !== undefined) set({ data: next });
    },
    peekPending: () => pending,
  };
};