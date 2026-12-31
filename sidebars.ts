import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

// Curated sidebar for the 2026–27 season (51st ICPC Asia EC).
// Labels are kept short so the sidebar stays scannable; full titles live on each page.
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
      label: 'Online Qualifier',
      collapsible: true,
      collapsed: false,
      items: [
        {
          type: 'doc',
          id: '51/online-handbook',
          label: 'Contestant Handbook',
        },
        {
          type: 'doc',
          id: '51/online-1-precontest-announcement',
          label: 'Qualifier 1 — Pre-Contest Announcement',
        },
        {
          type: 'doc',
          id: '51/online-2-precontest-announcement',
          label: 'Qualifier 2 — Pre-Contest Announcement',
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
          type: 'doc',
          id: '51/xian-slot-allocation',
          label: "Xi'an — Slot Allocation Plan",
        },
        {
          type: 'doc',
          id: '51/chengdu-slot-allocation',
          label: 'Chengdu — Slot Allocation Plan',
        },
        {
          type: 'doc',
          id: '51/wuhan-slot-allocation',
          label: 'Wuhan — Slot Allocation Plan',
        },
        {
          type: 'doc',
          id: '51/nanjing-slot-allocation',
          label: 'Nanjing — Slot Allocation Plan',
        },
        {
          type: 'doc',
          id: '51/shenyang-slot-allocation',
          label: 'Shenyang — Slot Allocation Plan',
        },
        {
          type: 'doc',
          id: '51/shanghai-slot-allocation',
          label: 'Shanghai — Slot Allocation Plan',
        },
        {
          type: 'doc',
          id: '51/nanchang-slot-allocation',
          label: 'Nanchang — Slot Allocation Plan',
        },
        {
          type: 'doc',
          id: '51/hk-slot-allocation',
          label: 'Hong Kong & Macau — Slot Allocation Plan & EC-Final Rules',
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
          id: '51/ecf-slot-allocation',
          label: 'Slot Allocation Plan',
        },
        {
          type: 'doc',
          id: '51/ecf-qualification-announcement',
          label: 'Slot Announcement & Qualifying Team List',
        },
        {
          type: 'doc',
          id: '51/ecf-registration-hotel-guide',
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
          id: '51/oms-macos',
          label: 'OMS macOS Application Form (suspended)',
        },
      ],
    },
  ],
};

export default sidebars;
