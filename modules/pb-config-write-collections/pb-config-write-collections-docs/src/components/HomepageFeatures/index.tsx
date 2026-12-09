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
        Export live collection schemas to <code>pb_config/collections.json</code>{" "}
        on serve and after collection changes.
      </>
    ),
    to: "/docs/",
  },
  {
    title: "Plugin",
    Svg: require("@site/static/img/undraw_docusaurus_tree.svg").default,
    description: (
      <>Call <code>BindWriteCollections(app)</code> to register the export hooks.</>
    ),
    to: "/docs/plugin/getting-started",
  },
  {
    title: "TS Helpers",
    Svg: require("@site/static/img/undraw_docusaurus_react.svg").default,
    description: (
      <>
        Default superuser auth helpers for integration tests against the
        reference app.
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