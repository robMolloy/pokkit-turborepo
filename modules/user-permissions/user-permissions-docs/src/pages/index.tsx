import type { ReactNode } from "react";
import useDocusaurusContext from "@docusaurus/useDocusaurusContext";
import Layout from "@theme/Layout";
import Heading from "@theme/Heading";

export default function Home(): ReactNode {
  const { siteConfig } = useDocusaurusContext();
  return (
    <Layout title={siteConfig.title} description="User Permissions documentation">
      <main className="container margin-vert--xl">
        <Heading as="h1">hello kesh</Heading>
      </main>
    </Layout>
  );
}