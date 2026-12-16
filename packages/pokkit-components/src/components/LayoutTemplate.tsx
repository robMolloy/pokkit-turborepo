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

  return (
    <div className="flex h-dvh max-h-dvh flex-col">
      <div className="shrink-0">{p.Header}</div>

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {isOpen === true && (
          <button
            type="button"
            aria-label="Close sidebar"
            className="absolute inset-0 z-30 bg-black/50 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}

        <div
          className={cn(
            "absolute inset-y-0 left-0 z-40 h-full min-h-0 w-64 overflow-hidden border-r bg-background shadow-xl transition-[transform,width,opacity] duration-300 ease-in-out lg:relative lg:z-auto lg:shrink-0 lg:shadow-none",
            isOpen === true && "translate-x-0 opacity-100",
            isOpen === false &&
              "-translate-x-full opacity-0 pointer-events-none lg:translate-x-0 lg:w-0 lg:max-w-0 lg:opacity-0",
            isOpen === undefined &&
              "-translate-x-full opacity-0 pointer-events-none lg:translate-x-0 lg:w-64 lg:max-w-64 lg:opacity-100 lg:pointer-events-auto",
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
