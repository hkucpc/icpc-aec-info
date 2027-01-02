import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// Curated sidebar for the 2026–27 season (51st ICPC Asia EC and 12th CCPC).
// Labels are kept short so the sidebar stays scannable; full titles live on each page.
// Both contests follow the same shape: an overview page, groups by contest stage,
// then rules or an archive for superseded documents.
const sidebars: SidebarsConfig = {
  mainSidebar: [
    {
      type: 'doc',
      id: 'intro',
      label: 'Overview',
    },
    {
      type: 'doc',
      id: 'glossary',
      label: 'Glossary',
    },
    {
      type: 'category',
      label: 'ICPC Asia EC',
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: 'doc',
          id: 'icpc',
          label: 'ICPC Asia EC Overview',
        },
        {
          type: 'category',
          label: 'Online Contest',
          collapsible: true,
          collapsed: false,
          items: [
            {
              type: 'doc',
              id: 'icpc/51/online-handbook',
              label: 'Contestant Handbook',
            },
            {
              type: 'doc',
              id: 'icpc/51/online-registration',
              label: 'Registration Notice',
            },
            {
              type: 'doc',
              id: 'icpc/51/online-1-precontest-announcement',
              label: 'Contest 1 — Pre-Contest Announcement',
            },
            {
              type: 'doc',
              id: 'icpc/51/online-2-precontest-announcement',
              label: 'Contest 2 — Pre-Contest Announcement',
            },
          ],
        },
        {
          type: 'category',
          label: 'Regional Contests',
          collapsible: true,
          collapsed: false,
          items: [
            {
              type: 'category',
              label: "Xi'an",
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/xian-slot-allocation',
                  label: 'Slot Allocation Plan',
                },
                {
                  type: 'doc',
                  id: 'icpc/51/xian-invitation-guide',
                  label: 'Invitation Letter & Participation Guide',
                },
              ],
            },
            {
              type: 'category',
              label: 'Chengdu',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/chengdu-slot-allocation',
                  label: 'Slot Allocation Plan',
                },
                {
                  type: 'doc',
                  id: 'icpc/51/chengdu-invitation-guide',
                  label: 'Invitation Letter & Registration Guide',
                },
              ],
            },
            {
              type: 'category',
              label: 'Wuhan',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/wuhan-slot-allocation',
                  label: 'Slot Allocation Plan',
                },
                {
                  type: 'doc',
                  id: 'icpc/51/wuhan-invitation-guide',
                  label: 'Invitation Letter & Registration Guide',
                },
              ],
            },
            {
              type: 'category',
              label: 'Nanjing',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/nanjing-slot-allocation',
                  label: 'Slot Allocation Plan',
                },
                {
                  type: 'doc',
                  id: 'icpc/51/nanjing-invitation-guide',
                  label: 'Invitation Letter & Registration Guide',
                },
              ],
            },
            {
              type: 'category',
              label: 'Shenyang',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/shenyang-slot-allocation',
                  label: 'Slot Allocation Plan',
                },
                {
                  type: 'doc',
                  id: 'icpc/51/shenyang-invitation',
                  label: 'Invitation Letter',
                },
              ],
            },
            {
              type: 'category',
              label: 'Shanghai',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/shanghai-slot-allocation',
                  label: 'Slot Allocation Plan',
                },
                {
                  type: 'doc',
                  id: 'icpc/51/shanghai-invitation-guide',
                  label: 'Invitation Letter & Registration Guide',
                },
              ],
            },
            {
              type: 'category',
              label: 'Nanchang',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/nanchang-slot-allocation',
                  label: 'Slot Allocation Plan',
                },
                {
                  type: 'doc',
                  id: 'icpc/51/nanchang-invitation-guide',
                  label: 'Invitation Letter & Participation Guide',
                },
              ],
            },
            {
              type: 'category',
              label: 'Hong Kong',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'icpc/51/hk-slot-allocation',
                  label: 'Slot Allocation Plan & EC-Final Rules',
                },
              ],
            },
          ],
        },
        {
          type: 'category',
          label: 'EC-Final',
          collapsible: true,
          collapsed: false,
          items: [
            {
              type: 'doc',
              id: 'icpc/51/ecf-slot-allocation',
              label: 'Slot Allocation Plan',
            },
            {
              type: 'doc',
              id: 'icpc/51/ecf-qualification-announcement',
              label: 'Slot Announcement & Qualifying Team List',
            },
            {
              type: 'doc',
              id: 'icpc/51/ecf-registration-hotel-guide',
              label: 'Invitation, Registration & Hotel Booking Guide',
            },
          ],
        },
        {
          type: 'category',
          label: 'Archive',
          collapsible: true,
          collapsed: true,
          items: [
            {
              type: 'doc',
              id: 'icpc/51/oms-macos',
              label: 'OMS macOS Application Form (suspended)',
            },
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'CCPC',
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: 'doc',
          id: 'ccpc',
          label: 'CCPC Overview',
        },
        {
          type: 'category',
          label: 'Online Contest',
          collapsible: true,
          collapsed: false,
          items: [
            {
              type: 'doc',
              id: 'ccpc/12/online-notice',
              label: 'Online Contest Notice',
            },
            {
              type: 'doc',
              id: 'ccpc/12/online-handbook',
              label: 'Contestant Handbook',
            },
          ],
        },
        {
          type: 'category',
          label: 'National Contests',
          collapsible: true,
          collapsed: false,
          items: [
            {
              type: 'doc',
              id: 'ccpc/12/arrangements',
              label: '2026 Contest Schedule',
            },
            {
              type: 'category',
              label: 'Changchun',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'ccpc/12/changchun-invitation',
                  label: 'Invitation Letter & Schedule',
                },
              ],
            },
            {
              type: 'category',
              label: "Girls' Session",
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'ccpc/12/girls-session-invitation',
                  label: 'Invitation Letter',
                },
              ],
            },
            {
              type: 'category',
              label: 'Leshan',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'ccpc/12/leshan-guide',
                  label: 'Participation Guide',
                },
              ],
            },
            {
              type: 'category',
              label: 'Jingzhou',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'ccpc/12/jingzhou-invitation',
                  label: 'Invitation Letter & Schedule',
                },
              ],
            },
            {
              type: 'category',
              label: 'Xiamen',
              collapsible: true,
              collapsed: true,
              items: [
                {
                  type: 'doc',
                  id: 'ccpc/12/xiamen-invitation',
                  label: 'Invitation Letter & Schedule',
                },
              ],
            },
          ],
        },
        {
          type: 'category',
          label: 'Rules',
          collapsible: true,
          collapsed: true,
          items: [
            {
              type: 'doc',
              id: 'ccpc/rules/basic-rules',
              label: 'Basic Rules',
            },
            {
              type: 'doc',
              id: 'ccpc/rules/misconduct-penalties',
              label: 'Misconduct and Penalties',
            },
            {
              type: 'doc',
              id: 'ccpc/rules/problem-setting',
              label: 'Problem Setting and Judging',
            },
          ],
        },
      ],
    },
  ],
};

export default sidebars;
