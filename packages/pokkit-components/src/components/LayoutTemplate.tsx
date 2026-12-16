import { cn } from "@repo/pokkit-shadcn";
import { Modal } from "./Modal";
import { useSidebarStore } from "./SidebarToggle";

export const PreserveScrollAbility = (p: {
  children: React.ReactNode;
  className?: HTMLDivElement["className"];
}) => <div className={`flex h-full flex-col ${p.className ?? ""}`}>{p.children}</div>;

export const Scroll = (p: {
  children: React.ReactNode;
  className?: HTMLDivElement["className"];
}) => <div className={`flex-1 overflow-y-auto ${p.className ?? ""}`}>{p.children}</div>;

export const MainLayout = (p: {
  children: React.ReactNode;
  className?: HTMLDivElement["className"];
}) => {
  return <div className={`p-6 ${p.className ?? ""}`}>{p.children}</div>;
};
export const MainFixedLayout = (p: { children: React.ReactNode }) => {
  return <PreserveScrollAbility>{p.children}</PreserveScrollAbility>;
};

export const LayoutTemplate = (p: {
  children: React.ReactNode;
  Header: React.ReactNode;
  LeftSidebar: React.ReactNode;
}) => {
  const isOpen = useSidebarStore((state) => state.isOpen);
  const setIsOpen = useSidebarStore((state) => state.setIsOpen);
  const isMobileOverlayOpen = isOpen === true;

  return (
    <div className="flex h-dvh max-h-dvh flex-col">
      <div className="shrink-0">{p.Header}</div>

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <button
          type="button"
          aria-label="Close sidebar"
          aria-hidden={!isMobileOverlayOpen}
          tabIndex={isMobileOverlayOpen ? 0 : -1}
          className={cn(
            "absolute inset-0 z-30 bg-black/50 transition-opacity duration-300 ease-in-out lg:hidden",
            isMobileOverlayOpen ? "opacity-100" : "pointer-events-none opacity-0",
          )}
          onClick={() => setIsOpen(false)}
        />

        <div
          className={cn(
            "absolute inset-y-0 left-0 z-40 h-full min-h-0 w-64 overflow-hidden border-r bg-background shadow-xl transition-transform duration-300 ease-in-out lg:relative lg:z-auto lg:shrink-0 lg:shadow-none lg:transition-[width] lg:duration-300 lg:ease-in-out",
            isOpen === true && "translate-x-0 lg:w-64",
            isOpen === false &&
              "-translate-x-full pointer-events-none lg:pointer-events-none lg:w-0 lg:max-w-0 lg:translate-x-0",
            isOpen === undefined &&
              "-translate-x-full pointer-events-none lg:pointer-events-auto lg:w-64 lg:max-w-64 lg:translate-x-0",
          )}
        >
          {p.LeftSidebar}
        </div>

        <PreserveScrollAbility className="flex-1 overflow-y-auto">
          {p.children}
        </PreserveScrollAbility>
      </div>
      <Modal />
    </div>
  );
};
