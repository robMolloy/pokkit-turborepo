import {
  Sidebar,
  SidebarInset,
  SidebarProvider,
  useSidebar,
} from "@repo/pokkit-shadcn";
import * as React from "react";
import { Modal } from "./Modal";
import { SIDEBAR_DEFAULT_OPEN_MEDIA_QUERY, useSidebarStore } from "./SidebarToggle";

function useLayoutSidebarOpen() {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const setIsOpen = useSidebarStore((state) => state.setIsOpen);
  const [isLargeScreen, setIsLargeScreen] = React.useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia(SIDEBAR_DEFAULT_OPEN_MEDIA_QUERY).matches,
  );

  React.useEffect(() => {
    const mediaQuery = window.matchMedia(SIDEBAR_DEFAULT_OPEN_MEDIA_QUERY);
    const onChange = () => setIsLargeScreen(mediaQuery.matches);
    mediaQuery.addEventListener("change", onChange);
    return () => mediaQuery.removeEventListener("change", onChange);
  }, []);

  const open = isOpen === undefined ? isLargeScreen : isOpen;

  return { open, setIsOpen, isOpen };
}

/** Keeps shadcn mobile sheet state aligned with the persisted sidebar store. */
function SidebarMobileSync({ isOpen }: { isOpen: boolean | undefined }) {
  const { isMobile, openMobile, setOpenMobile } = useSidebar();

  React.useEffect(() => {
    if (!isMobile) {
      return;
    }
    if (isOpen === true && !openMobile) {
      setOpenMobile(true);
    }
    if (isOpen === false && openMobile) {
      setOpenMobile(false);
    }
  }, [isOpen, isMobile, openMobile, setOpenMobile]);

  React.useEffect(() => {
    if (!isMobile) {
      return;
    }
    const setIsOpen = useSidebarStore.getState().setIsOpen;
    if (openMobile && isOpen !== true) {
      setIsOpen(true);
    }
    if (!openMobile && isOpen === true) {
      setIsOpen(false);
    }
  }, [openMobile, isMobile, isOpen]);

  return null;
}

export const ShadcnLayoutTemplate = (p: {
  children: React.ReactNode;
  Header: React.ReactNode;
  Sidebar: React.ReactNode;
}) => {
  const { open, setIsOpen, isOpen } = useLayoutSidebarOpen();

  return (
    <div className="min-h-dvh">
      <SidebarProvider open={open} onOpenChange={setIsOpen}>
        <SidebarMobileSync isOpen={isOpen} />
        {p.Header}
        <div className="flex min-w-0">
          <Sidebar
            collapsible="offcanvas"
            className="top-14 z-40 h-[calc(100dvh-3.5rem)]"
          >
            {p.Sidebar}
          </Sidebar>
          <SidebarInset className="min-w-0 flex-1">{p.children}</SidebarInset>
        </div>
        <Modal />
      </SidebarProvider>
    </div>
  );
};