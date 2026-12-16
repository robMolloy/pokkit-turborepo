import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect } from "react";
import { Button } from "./button";
import { CustomIcon } from "./CustomIcon";
import { useIsMobile } from "../hooks/useIsMobile";

interface SidebarState {
  isOpen: boolean;
  hasHydrated: boolean;
  setIsOpen: (isOpen: boolean) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
  toggle: () => void;
}

const useInitSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      isOpen: true,
      hasHydrated: false,
      setIsOpen: (isOpen) => set({ isOpen }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
      toggle: () => set({ isOpen: !get().isOpen }),
    }),
    {
      name: "sidebar-open",
      partialize: (state) => ({ isOpen: state.isOpen }),
    },
  ),
);

export const useSidebarStore = useInitSidebarStore;

/** Resolved open/closed while persisted preference is still loading (`hasHydrated === false`). */
export function useSidebarIsOpen() {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const hasHydrated = useSidebarStore((state) => state.hasHydrated);
  const isMobile = useIsMobile();

  if (!hasHydrated) {
    if (isMobile === true) return false;
    if (isMobile === false) return true;
    return true;
  }

  return isOpen;
}

export function useSidebarHydration() {
  const setHasHydrated = useSidebarStore((state) => state.setHasHydrated);

  useEffect(() => {
    const finishHydration = () => setHasHydrated(true);

    if (useSidebarStore.persist.hasHydrated()) {
      finishHydration();
      return;
    }

    return useSidebarStore.persist.onFinishHydration(finishHydration);
  }, [setHasHydrated]);
}

export function SidebarToggle() {
  useSidebarHydration();
  const sidebarStore = useSidebarStore();
  const sidebarIsOpen = useSidebarIsOpen();

  return (
    <Button
      variant="outline"
      onClick={sidebarStore.toggle}
      title={sidebarIsOpen ? "Hide sidebar" : "Show sidebar"}
    >
      <CustomIcon iconName={sidebarIsOpen ? "PanelLeftClose" : "PanelLeft"} size="sm" />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
}