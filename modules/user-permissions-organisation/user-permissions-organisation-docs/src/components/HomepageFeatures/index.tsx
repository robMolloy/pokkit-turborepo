import type { ReactNode } from "react";
import clsx from "clsx";
import Link from "@docusaurus/Link";
import Heading from "@theme/Heading";
import styles from "./styles.module.css";

type FeatureItem = {
  title: string;
  Svg: React.ComponentType<React.ComponentProps<"svg">>;
  description: ReactNode;
  to: string;
};

const FeatureList: FeatureItem[] = [
  {
    title: "Overview",
    Svg: require("@site/static/img/undraw_docusaurus_mountain.svg").default,
    description: (
      <>
        Organisation plugin, TS helpers, reference app, and org
        collections (with user-permissions-global as a dependency).
      </>
    ),
    to: "/docs/",
  },
  {
    title: "Plugin",
    Svg: require("@site/static/img/undraw_docusaurus_tree.svg").default,
    description: (
      <>
        Wire the Go plugin into PocketBase, run migrations, and read
        permission matrices and API rule templates.
      </>
    ),
    to: "/docs/plugin/getting-started",
  },
  {
    title: "TS Helpers",
    Svg: require("@site/static/img/undraw_docusaurus_react.svg").default,
    description: (
      <>
        TypeScript utilities for tests and clients that talk to a PocketBase
        instance with organisations and organisationUserPermissions.
      </>
    ),
    to: "/docs/ts-helpers",
  },
];

function Feature({ title, Svg, description, to }: FeatureItem) {
  return (
    <div className={clsx("col col--4")}>
      <div className="text--center">
        <Svg className={styles.featureSvg} role="img" />
      </div>
      <div className="text--center padding-horiz--md">
        <Heading as="h3">
          <Link to={to}>{title}</Link>
        </Heading>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props) => (
            <Feature key={props.title} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}