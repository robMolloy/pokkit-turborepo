import { cn } from "@repo/pokkit-shadcn";
import { Modal } from "./Modal";
import { useSidebarStore } from "./SidebarToggle";

export const PreserveScrollAbility = (p: {
  children: React.ReactNode;
  className?: HTMLDivElement["className"];
}) => <div className={cn("flex h-full min-h-0 flex-col", p.className)}>{p.children}</div>;

export const Scroll = (p: {
  children: React.ReactNode;
  className?: HTMLDivElement["className"];
}) => <div className={cn("min-h-0 flex-1 overflow-y-auto", p.className)}>{p.children}</div>;

export const MainLayout = (p: {
  children: React.ReactNode;
  className?: HTMLDivElement["className"];
}) => <div className={cn("p-1 md:p-6", p.className)}>{p.children}</div>;

export const MainFixedLayout = (p: { children: React.ReactNode }) => (
  <PreserveScrollAbility>{p.children}</PreserveScrollAbility>
);

/** Header is `sticky top-0 h-14`. Sidebar fills the viewport below it; main content scrolls with the page. */
export const LayoutTemplate = (p: {
  children: React.ReactNode;
  Header: React.ReactNode;
  LeftSidebar: React.ReactNode;
}) => {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const setIsOpen = useSidebarStore((state) => state.setIsOpen);
  const overlayOpen = isOpen === true;

  return (
    <div className="min-h-dvh">
      {p.Header}

      <button
        type="button"
        aria-label="Close sidebar"
        aria-hidden={!overlayOpen}
        tabIndex={overlayOpen ? 0 : -1}
        className={cn(
          "fixed inset-0 z-30 bg-black/50 transition-opacity duration-300 ease-in-out lg:hidden",
          overlayOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setIsOpen(false)}
      />

      <div className="flex min-w-0">
        <aside
          aria-hidden={isOpen === false ? true : undefined}
          className={cn(
            "sticky top-14 h-[calc(100dvh-3.5rem)] w-64 shrink-0 overflow-x-clip overflow-y-hidden border-r bg-background",
            "max-lg:fixed max-lg:left-0 max-lg:z-40 max-lg:shadow-xl max-lg:transition-transform max-lg:duration-300 max-lg:ease-in-out",
            "lg:transition-[width,transform] lg:duration-300 lg:ease-in-out",
            isOpen === true && "max-lg:translate-x-0 lg:w-64 lg:translate-x-0",
            isOpen === false &&
              "max-lg:pointer-events-none max-lg:-translate-x-full lg:w-0 lg:min-w-0 lg:max-w-0 lg:-translate-x-full lg:overflow-x-clip lg:border-r-0 lg:pointer-events-none",
            isOpen === undefined &&
              "max-lg:pointer-events-none max-lg:-translate-x-full lg:w-64 lg:translate-x-0",
          )}
        >
          {/* Fixed width so the aside can animate to w-0 on desktop without nav content painting outside. */}
          <div className="flex h-full w-64 min-h-0 flex-col">{p.LeftSidebar}</div>
        </aside>

        <main className="min-w-0 flex-1">{p.children}</main>
      </div>
      <Modal />
    </div>
  );
};
