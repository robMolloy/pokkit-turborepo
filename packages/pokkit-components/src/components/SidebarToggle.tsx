import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Button } from "./button";
import { CustomIcon } from "./CustomIcon";

interface SidebarState {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  toggle: () => void;
}

const useInitSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      isOpen: true,
      setIsOpen: (isOpen) => set({ isOpen }),
      toggle: () => set({ isOpen: !get().isOpen }),
    }),
    { name: "sidebar-open" },
  ),
);

export const useSidebarStore = useInitSidebarStore;

export function SidebarToggle() {
  const sidebarStore = useSidebarStore();

  return (
    <Button
      variant="outline"
      onClick={sidebarStore.toggle}
      title={sidebarStore.isOpen ? "Hide sidebar" : "Show sidebar"}
    >
      <CustomIcon
        iconName={sidebarStore.isOpen ? "PanelLeftClose" : "PanelLeft"}
        size="sm"
      />
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
}