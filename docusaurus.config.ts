import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

// This runs in Node.js - Don't use client-side code here (browser APIs, JSX...)

const siteUrl = 'https://hkucpc.github.io';
const baseUrl = '/icpc-aec-info/';

const config: Config = {
  title: 'ICPC Asia EC & CCPC Info',
  tagline: 'Know the Contests. Know the Rules.',
  favicon: 'img/favicon.ico',

  // Future flags, see https://docusaurus.io/docs/api/docusaurus-config#future
  future: {
    v4: true, // Improve compatibility with the upcoming Docusaurus v4
    faster: true, // Faster builds: Rspack, SWC, Lightning CSS
  },

  // Set the production url of your site here
  url: siteUrl,
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl,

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

  headTags: [
    {
      tagName: 'link',
      attributes: {
        rel: 'apple-touch-icon',
        sizes: '180x180',
        href: `${baseUrl}img/apple-touch-icon.png`,
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'icon',
        type: 'image/png',
        sizes: '32x32',
        href: `${baseUrl}img/favicon-32x32.png`,
      },
    },
    {
      tagName: 'link',
      attributes: {
        rel: 'manifest',
        href: `${baseUrl}manifest.webmanifest`,
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'theme-color',
        content: '#1f3d33',
        media: '(prefers-color-scheme: light)',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'theme-color',
        content: '#142c24',
        media: '(prefers-color-scheme: dark)',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'apple-mobile-web-app-title',
        content: 'ICPC Asia EC & CCPC Info',
      },
    },
  ],

  themeConfig: {
    // Default social card (1200×630) for Open Graph / Twitter previews
    image: 'img/social-card.png',
    metadata: [
      {
        name: 'keywords',
        content:
          'ICPC, ICPC Asia EC, ICPC Asia East Continent, EC-Final, Online Contest, regional contests, slot allocation, contest handbook, CCPC, China Collegiate Programming Contest, CCPC Final, CCPC Basic Rules',
      },
      {name: 'author', content: 'HKU Competitive Programming Community'},
      {property: 'og:site_name', content: 'ICPC Asia EC & CCPC Info'},
      {property: 'og:type', content: 'website'},
      {property: 'og:image:width', content: '1200'},
      {property: 'og:image:height', content: '630'},
      {
        property: 'og:image:alt',
        content: 'ICPC Asia EC & CCPC Info — Know the Contests. Know the Rules.',
      },
      {
        name: 'twitter:image:alt',
        content: 'ICPC Asia EC & CCPC Info — Know the Contests. Know the Rules.',
      },
    ],
    colorMode: {
      respectPrefersColorScheme: true,
    },
    announcementBar: {
      id: 'disclaimer',
      content:
        'Unofficial community translation — the official Chinese documents always take precedence. <a href="https://icpc.pku.edu.cn/" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline; font-weight: 600;">ICPC Asia EC official site <span aria-hidden="true">↗</span><span class="visually-hidden"> (opens in a new tab)</span></a> · <a href="https://ccpc.io/" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline; font-weight: 600;">CCPC official site <span aria-hidden="true">↗</span><span class="visually-hidden"> (opens in a new tab)</span></a>',
      backgroundColor: '#1f3d33',
      textColor: '#ffffff',
      isCloseable: false,
    },
    navbar: {
      title: 'ICPC Asia EC & CCPC Info',
      logo: {
        alt: 'ICPC Asia EC & CCPC Info — home',
        src: 'img/logo.svg',
        width: 32,
        height: 32,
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
            {
              label: 'CCPC (ccpc.io)',
              href: 'https://ccpc.io/',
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
              label: 'Contributing Guide',
              href: 'https://github.com/hkucpc/icpc-aec-info/blob/master/CONTRIBUTING.md',
            },
            {
              label: 'Request a Translation',
              href: 'https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-request.yml',
            },
            {
              label: 'Report a Translation Error',
              href: 'https://github.com/hkucpc/icpc-aec-info/issues/new?template=translation-error.yml',
            },
          ],
        },
      ],
      copyright: `<p><strong>ICPC Asia EC & CCPC Info</strong> — Know the Contests. Know the Rules.</p><p><strong>Disclaimer:</strong> ICPC Asia EC & CCPC Info is an unofficial, community-driven project and is not affiliated with ICPC Asia EC, the ICPC Foundation, or the CCPC Organizing Committee. Translations are produced by volunteers and may contain errors; the official Chinese documents always take precedence.</p><p>Copyright © ${new Date().getFullYear()} HKU Competitive Programming Community. Built with Docusaurus.</p>`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
