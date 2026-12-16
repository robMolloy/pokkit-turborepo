import { cn } from "@repo/pokkit-shadcn";
import { Modal } from "./Modal";
import { useSidebarHydration, useSidebarIsOpen, useSidebarStore } from "./SidebarToggle";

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
  useSidebarHydration();
  const sidebarIsOpen = useSidebarIsOpen();
  const hasHydrated = useSidebarStore((state) => state.hasHydrated);

  return (
    <div className="flex h-dvh max-h-dvh flex-col">
      <div className="shrink-0">{p.Header}</div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div
          className={cn(
            "h-full shrink-0 overflow-hidden",
            hasHydrated && "transition-[width] duration-300 ease-in-out",
            sidebarIsOpen ? "w-64" : "w-0",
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