import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Button } from "./button";
import { CustomIcon } from "./CustomIcon";

/** Matches Tailwind `lg` — sidebar is open by default from this width when `isOpen` is undefined. */
export const SIDEBAR_DEFAULT_OPEN_MEDIA_QUERY = "(min-width: 1024px)";

export const isSmallScreen = () =>
  typeof window !== "undefined" &&
  !window.matchMedia(SIDEBAR_DEFAULT_OPEN_MEDIA_QUERY).matches;

export const closeSidebarIfSmallScreen = () => {
  if (isSmallScreen()) {
    useInitSidebarStore.getState().setIsOpen(false);
  }
};

interface SidebarState {
  isOpen: boolean | undefined;
  setIsOpen: (isOpen: boolean | undefined) => void;
  toggle: () => void;
}

const useInitSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      isOpen: undefined,
      setIsOpen: (isOpen) => set({ isOpen }),
      toggle: () => {
        const { isOpen } = get();
        if (isOpen === undefined) {
          const isLargeScreen =
            typeof window !== "undefined" &&
            window.matchMedia(SIDEBAR_DEFAULT_OPEN_MEDIA_QUERY).matches;
          set({ isOpen: !isLargeScreen });
          return;
        }
        set({ isOpen: !isOpen });
      },
    }),
    { name: "sidebar-open" },
  ),
);

export const useSidebarStore = useInitSidebarStore;

export function SidebarToggle() {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const toggle = useSidebarStore((state) => state.toggle);

  return (
    <Button variant="outline" onClick={toggle} title="Toggle sidebar">
      {isOpen === undefined ? (
        <>
          <CustomIcon iconName="PanelLeft" size="sm" className="lg:hidden" />
          <CustomIcon iconName="PanelLeftClose" size="sm" className="hidden lg:block" />
        </>
      ) : (
        <CustomIcon iconName={isOpen ? "PanelLeftClose" : "PanelLeft"} size="sm" />
      )}
      <span className="sr-only">Toggle sidebar</span>
    </Button>
  );
}