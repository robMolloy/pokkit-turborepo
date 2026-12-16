import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useSyncExternalStore } from "react";
import { CustomIcon } from "./CustomIcon";
import {
  nextSidebarPreferenceAfterToggle,
  SIDEBAR_MD_MEDIA_QUERY,
  sidebarToggleShowsCloseIcon,
  type SidebarOpenPreference,
} from "./sidebarOpen";

interface SidebarState {
  isOpen: SidebarOpenPreference;
  setIsOpen: (isOpen: boolean) => void;
  toggle: () => void;
}

const useInitSidebarStore = create<SidebarState>()(
  persist(
    (set, get) => ({
      isOpen: undefined,
      setIsOpen: (isOpen) => set({ isOpen }),
      toggle: () => {
        const preference = get().isOpen;
        const isMdViewport = window.matchMedia(SIDEBAR_MD_MEDIA_QUERY).matches;
        set({ isOpen: nextSidebarPreferenceAfterToggle({ preference, isMdViewport }) });
      },
    }),
    { name: "sidebar-open" },
  ),
);

export const useSidebarStore = useInitSidebarStore;

function subscribeMdViewport(onStoreChange: () => void) {
  const media = window.matchMedia(SIDEBAR_MD_MEDIA_QUERY);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getMdViewportSnapshot(): boolean {
  return window.matchMedia(SIDEBAR_MD_MEDIA_QUERY).matches;
}

function getMdViewportServerSnapshot(): boolean {
  return true;
}

export function useIsMdViewport(): boolean {
  return useSyncExternalStore(subscribeMdViewport, getMdViewportSnapshot, getMdViewportServerSnapshot);
}

const sidebarToggleButtonClassName =
  "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border border-input bg-background text-sm font-medium shadow-xs transition-all outline-none hover:bg-accent hover:text-accent-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:border-input dark:bg-input/30 dark:hover:bg-input/50";

export function SidebarToggle() {
  const preference = useSidebarStore((state) => state.isOpen);
  const toggle = useSidebarStore((state) => state.toggle);
  const isMdViewport = useIsMdViewport();

  const showsCloseWhenKnown = sidebarToggleShowsCloseIcon({ preference, isMdViewport });
  const titleWhenKnown = showsCloseWhenKnown ? "Hide sidebar" : "Show sidebar";

  return (
    <button
      type="button"
      className={sidebarToggleButtonClassName}
      onClick={toggle}
      title={preference === undefined ? undefined : titleWhenKnown}
    >
      {preference === undefined ? (
        <>
          <CustomIcon
            iconName="PanelLeftClose"
            size="sm"
            className="hidden md:inline-flex"
            aria-hidden
          />
          <CustomIcon iconName="PanelLeft" size="sm" className="inline-flex md:hidden" aria-hidden />
          <span className="sr-only">
            <span className="md:hidden">Show sidebar</span>
            <span className="hidden md:inline">Hide sidebar</span>
          </span>
        </>
      ) : (
        <>
          <CustomIcon
            iconName={showsCloseWhenKnown ? "PanelLeftClose" : "PanelLeft"}
            size="sm"
            aria-hidden
          />
          <span className="sr-only">{titleWhenKnown}</span>
        </>
      )}
    </button>
  );
}