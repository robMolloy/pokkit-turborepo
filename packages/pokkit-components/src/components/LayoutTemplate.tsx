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

  return (
    <div className="flex h-dvh max-h-dvh flex-col">
      <div className="shrink-0">{p.Header}</div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div
          className={cn(
            "h-full min-h-0 shrink-0 overflow-hidden transition-[width,opacity] duration-300 ease-in-out",
            isOpen === true && "w-64 opacity-100",
            isOpen === false && "w-0 opacity-0 pointer-events-none",
            isOpen === undefined &&
              "w-0 opacity-0 pointer-events-none lg:w-64 lg:opacity-100 lg:pointer-events-auto",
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
