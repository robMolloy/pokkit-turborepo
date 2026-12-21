import { ShadcnLayoutTemplate } from "@repo/pokkit-components";
import { SidebarRail } from "@repo/pokkit-shadcn";
import { ShadcnAppSidebar } from "../LeftSidebar";
import { PocketBase } from "@/config/pocketbaseConfig";

export const SidebarLayout = (p: {
  pb: PocketBase;
  header: React.ReactNode;
  children: React.ReactNode;
}) => {
  return (
    <ShadcnLayoutTemplate
      Header={p.header}
      Sidebar={
        <>
          <SidebarRail />
          <ShadcnAppSidebar pb={p.pb} />
        </>
      }
    >
      {p.children}
    </ShadcnLayoutTemplate>
  );
};