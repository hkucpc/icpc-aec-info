import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const config: Config = {
  title: 'ICPC Asia EC Info',
  tagline: 'Know the Region. Know the Rules.',
  favicon: 'img/favicon.ico',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
  },

  // Set the production url of your site here
  url: 'https://hkucpc.github.io',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: '/icpc-aec-info/',

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'hkucpc', // Usually your GitHub org/user name.
  projectName: 'icpc-aec-info', // Usually your repo name.

  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
          editUrl:
            'https://github.com/hkucpc/icpc-aec-info/edit/master/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
      } satisfies Preset.Options,
    ],
  ],

  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      {
        hashed: true,
        language: ['en', 'zh'],
        indexDocs: true,
        indexBlog: false,
        docsRouteBasePath: '/',
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 8,
        searchResultContextMaxLength: 60,
      },
    ],
  ],

  themeConfig: {
    // Replace with your project's social card
    image: 'img/docusaurus-social-card.jpg',
    colorMode: {
      respectPrefersColorScheme: true,
    },
    announcementBar: {
      id: 'disclaimer',
      content:
        'Unofficial community translation — the official Chinese documents always take precedence. <a href="https://icpc.pku.edu.cn/" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline; font-weight: 600;">Official ICPC Asia EC site ↗</a>',
      backgroundColor: '#1f3d33',
      textColor: '#ffffff',
      isCloseable: false,
    },
    navbar: {
      title: 'ICPC Asia EC Info',
      logo: {
        alt: 'ICPC Asia EC Info Logo',
        src: 'img/logo.svg',
      },
      items: [
        {
          href: 'https://icpc.pku.edu.cn/',
          label: 'Official Site',
          position: 'right',
        },
        {
          href: 'https://github.com/hkucpc/icpc-aec-info',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Official',
          items: [
            {
              label: 'ICPC Asia EC (icpc.pku.edu.cn)',
              href: 'https://icpc.pku.edu.cn/',
            },
          ],
        },
        {
          title: 'This Site',
          items: [
            {
              label: 'GitHub Repository',
              href: 'https://github.com/hkucpc/icpc-aec-info',
            },
            {
              label: 'Report a Translation Issue',
              href: 'https://github.com/hkucpc/icpc-aec-info/issues/new',
            },
          ],
        },
      ],
      copyright: `<p><strong>Disclaimer:</strong> ICPC Asia EC Info is an unofficial, community-driven project and is not affiliated with ICPC Asia EC or the ICPC Foundation. Translations are produced by volunteers and may contain errors; the official Chinese documents always take precedence.</p><p>Copyright © ${new Date().getFullYear()} HKU Competitive Programming Community. Built with Docusaurus.</p>`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
