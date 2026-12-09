import { themes as prismThemes } from "prism-react-renderer";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: "go-helpers",
  tagline: "Shared file and JSON utilities for Go in pokkit-turborepo",
  favicon: "img/favicon.ico",

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: "https://localhost:3000",
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: "/",

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: "pokkit", // Usually your GitHub org/user name.
  projectName: "go-helpers", // Usually your repo name.

  onBrokenLinks: "throw",

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: "en",
    locales: ["en"],
  },

  markdown: {
    format: "detect",
    // `future.v4` disables MDX1 compat by default; re-enable so `:::note Title` admonitions parse.
    mdx1Compat: {
      admonitions: true,
    },
  },

  presets: [
    [
      "classic",
      {
        docs: {
          sidebarPath: "./sidebars.ts",
          // Please change this to your repo.
          // Remove this to remove the "edit this page" links.
          editUrl:
            "https://github.com/robMolloy/pokkit-turborepo/tree/main/modules/go-helpers/go-helpers-docs",
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: "img/docusaurus-social-card.jpg",
    colorMode: {
      respectPrefersColorScheme: true,
    },
    navbar: {
      title: "Go Helpers",
      logo: {
        alt: "Pokkit Logo",
        src: "img/logo.svg",
      },
      items: [
        {
          type: "doc",
          docId: "overview/index",
          position: "left",
          label: "Overview",
        },
        {
          type: "doc",
          docId: "go-helpers/index",
          position: "left",
          label: "Go library",
        },
        {
          href: "https://github.com/robMolloy/pokkit-turborepo",
          label: "GitHub",
          position: "right",
        },
      ],
    },
    footer: {
      style: "dark",
      links: [
        {
          title: "Overview",
          items: [{ label: "Overview", to: "/docs/" }],
        },
        {
          title: "Library",
          items: [{ label: "Go helpers", to: "/docs/go-helpers" }],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} Pokkit Starter, Inc. Built with Docusaurus.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;