import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@repo/pokkit-shadcn";

const AppSidebar = () => {
  return (
    <Sidebar>
      <SidebarRail />
      <SidebarHeader>asd</SidebarHeader>
      <SidebarContent>
        <SidebarGroup />

        <SidebarGroup />
      </SidebarContent>
      <SidebarFooter>bottom</SidebarFooter>
    </Sidebar>
  );
};

export const SidebarLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main>
        <SidebarTrigger />
        {children}
      </main>
    </SidebarProvider>
  );
};
