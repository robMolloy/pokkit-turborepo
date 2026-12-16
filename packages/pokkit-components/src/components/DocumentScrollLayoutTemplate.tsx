import { cn } from "@repo/pokkit-shadcn";
import { useSidebarStore } from "./SidebarToggle";

/** Must stay in sync with `Header` (`h-14`). */
export const LAYOUT_HEADER_HEIGHT_CLASS = "h-14";
export const LAYOUT_BELOW_HEADER_STICKY_CLASS = "top-14";
export const LAYOUT_BELOW_HEADER_HEIGHT_CLASS =
  "h-[calc(100dvh-3.5rem)] max-h-[calc(100dvh-3.5rem)]";

/**
 * App shell where the **document** scrolls (main column grows with content).
 *
 * - Mobile browsers can collapse the URL bar while scrolling main content.
 * - Header stays visible via `position: sticky` (see `Header`).
 * - Sidebar is viewport-tall **below** the header (not under it); only the
 *   sidebar middle section scrolls (see `LeftSidebar`).
 */
export const DocumentScrollLayoutTemplate = (p: {
  children: React.ReactNode;
  Header: React.ReactNode;
  LeftSidebar: React.ReactNode;
}) => {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const setIsOpen = useSidebarStore((state) => state.setIsOpen);
  const isMobileOverlayOpen = isOpen === true;

  return (
    <div className="min-h-dvh">
      {p.Header}

      <button
        type="button"
        aria-label="Close sidebar"
        aria-hidden={!isMobileOverlayOpen}
        tabIndex={isMobileOverlayOpen ? 0 : -1}
        className={cn(
          "fixed inset-0 z-30 bg-black/50 transition-opacity duration-300 ease-in-out lg:hidden",
          isMobileOverlayOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setIsOpen(false)}
      />

      <div className="flex w-full min-w-0">
        <aside
          className={cn(
            "z-40 flex w-64 shrink-0 flex-col border-r bg-background",
            LAYOUT_BELOW_HEADER_HEIGHT_CLASS,
            "fixed left-0 transition-transform duration-300 ease-in-out lg:sticky lg:translate-x-0 lg:shadow-none",
            LAYOUT_BELOW_HEADER_STICKY_CLASS,
            isOpen === true && "translate-x-0 shadow-xl",
            isOpen === false &&
              "-translate-x-full pointer-events-none lg:pointer-events-none lg:w-0 lg:max-w-0 lg:border-r-0",
            isOpen === undefined &&
              "-translate-x-full pointer-events-none lg:pointer-events-auto lg:w-64 lg:max-w-64 lg:translate-x-0",
          )}
        >
          {p.LeftSidebar}
        </aside>

        <main className="min-w-0 flex-1">{p.children}</main>
      </div>
    </div>
  );
};