// The blocks gallery: one entry per copy-paste block in app/blocks/library/<slug>.tsx.
// Plain data, no React, so the sitemap, search and llms.txt can import it.

export type BlockCategory = 'Marketing' | 'Auth' | 'App' | 'Forms' | 'Data' | 'E-commerce' | 'Feedback' | 'AI';

/**
 * What a block is: a whole screen, a full-width strip of a page, or one box that sits in a grid
 * or a sidebar. A page is built from sections and cards, and a section can hold cards.
 */
export type BlockKind = 'page' | 'section' | 'card';

export interface BlockMeta {
  /** URL segment and file name: /blocks/<slug>, app/blocks/library/<slug>.tsx */
  slug: string;
  /** Page name, in title case */
  name: string;
  /** One sentence for the gallery card, the page intro and the meta description */
  description: string;
  category: BlockCategory;
  kind: BlockKind;
  /**
   * The blocks this one imports and is built from, as slugs in the order of its imports. The
   * page's copy inlines them (lib/blocks/flatten.ts); a test keeps this list equal to the imports.
   */
  parts?: string[];
  /** A card's width in a layout, from CARD_WIDTHS: its preview and thumbnail start at it */
  cardWidth?: number;
  /** The `<title>` and Open Graph title of the block page */
  seoTitle: string;
  /** VaneUI components the block renders, most telling first; Table stands for its parts (Thead, Tr, Td...) */
  components: string[];
  /** How the layout changes across 390, 768, 1024 and 1280px */
  adapts: string[];
}

export const BLOCK_CATEGORIES: BlockCategory[] = ['Marketing', 'Auth', 'App', 'Forms', 'Data', 'E-commerce', 'Feedback', 'AI'];

/** The preview widths, from phone to desktop */
export const BLOCK_WIDTHS = [
  { label: 'Phone', width: 390 },
  { label: 'Tablet', width: 768 },
  { label: 'Laptop', width: 1024 },
  { label: 'Desktop', width: 1280 },
] as const;

/** The widths a card is previewed at: a slot in a four-, three- or two-column grid, or a full row */
export const CARD_WIDTHS = [
  { label: 'Narrow', width: 320 },
  { label: 'Medium', width: 400 },
  { label: 'Wide', width: 600 },
  { label: 'Full', width: 960 },
] as const;

/** The kinds, in the order the gallery lists them, with their index pages */
export const BLOCK_KINDS: { kind: BlockKind; label: string; plural: string }[] = [
  { kind: 'page', label: 'Page', plural: 'Pages' },
  { kind: 'section', label: 'Section', plural: 'Sections' },
  { kind: 'card', label: 'Card', plural: 'Cards' },
];

/** The URL segment of each kind's index page: /blocks/pages, /blocks/sections, /blocks/cards */
export const BLOCK_KIND_SLUGS: Record<BlockKind, string> = { page: 'pages', section: 'sections', card: 'cards' };

export const BLOCK_THEMES = ['light', 'dark'] as const;
export type BlockTheme = typeof BLOCK_THEMES[number];

export const BLOCKS: BlockMeta[] = [
  {
    slug: 'landing',
    name: 'Landing Page',
    description: 'A whole product page: header, a hero over the product screenshot, customer logos, three features, a quote with four numbers, a dark call to action and a footer.',
    category: 'Marketing',
    kind: 'page',
    seoTitle: 'Landing Page Block for React + Tailwind CSS | VaneUI',
    components: ['Section', 'Container', 'PageTitle', 'Img', 'Grid6', 'Grid3', 'Grid4', 'Card', 'Icon', 'AvatarGroup', 'Avatar', 'Badge', 'NavLink', 'Menu', 'MenuItem', 'IconButton', 'Button', 'Link', 'Divider', 'SectionTitle', 'Title', 'Text', 'Row', 'Col'],
    adapts: [
      '1024px and up: the links sit in the header, with six logos, three feature cards and four numbers in their rows.',
      'Below 1024px: a menu button holds the links, the logos go to three per row and the features and numbers to two.',
      'Below 768px: the hero buttons fill the width, the logos go to two per row and the features to one.',
    ],
  },
  {
    slug: 'navbar',
    name: 'Navbar',
    description: 'An announcement bar over the logo, a product menu with descriptions, page links, search, sign in and a trial button, all in one menu below 1024px.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Navbar Block for React + Tailwind CSS | VaneUI',
    components: ['NavLink', 'Menu', 'MenuItem', 'MenuLabel', 'Kbd', 'Button', 'IconButton', 'Link', 'Divider', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1280px and up: the logo, the Product menu and three links on the left; search with its shortcut, Sign in and the trial button on the right.',
      'Below 1280px: the search button goes; below 1024px the links and Sign in move into a menu button beside the trial button.',
      'Below 768px: the announcement bar hides. The current page is highlighted and its link carries aria-current.',
    ],
  },
  {
    slug: 'hero-centered',
    name: 'Centered Hero',
    description: 'A news badge, a large headline, two buttons and a rating over a framed product screenshot that swaps with the light or dark theme.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Centered Hero Section Block for React + Tailwind CSS | VaneUI',
    components: ['PageTitle', 'Img', 'Badge', 'Button', 'AvatarGroup', 'Avatar', 'Card', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: the screenshot shows the whole dashboard at up to 1152px wide under the centered text.',
      'Below 1024px: the screenshot scales down with the column and keeps its frame.',
      'Below 768px: the buttons stack and fill the width, and the rating wraps under the avatars.',
    ],
  },
  {
    slug: 'hero-split',
    name: 'Split Hero',
    description: 'A headline, an email signup and three perks beside a revenue chart card with a churn alert and a retention card floating over its corners.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Split Hero Section Block for React + Tailwind CSS | VaneUI',
    components: ['PageTitle', 'Card', 'Input', 'Label', 'Button', 'Badge', 'Avatar', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1280px and up: the text beside the chart, with the alert over its lower left corner and the retention card over its upper right.',
      'Below 1280px: the retention card hides; below 1024px the chart moves under the text and the alert sits under the chart.',
      'Below 768px: the email field and its button stack, and the button fills the width.',
    ],
  },
  {
    slug: 'logo-cloud',
    name: 'Logo Cloud',
    description: 'One line about who uses the product over six customer logos, each a one-color mark in its own type style, in cells divided by thin lines.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Logo Cloud Block for React + Tailwind CSS | VaneUI',
    components: ['Grid6', 'Link', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: six logos in one row.',
      'Below 1024px: two rows of three, with lines between the rows too.',
      'Below 768px: three rows of two. The logos take the text color, so they follow light and dark mode.',
    ],
  },
  {
    slug: 'features-grid',
    name: 'Feature Grid',
    description: 'A heading and a docs button over six features, each with a tinted icon, a title and two lines, in cells divided by thin lines.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Feature Grid Block for React + Tailwind CSS | VaneUI',
    components: ['Grid3', 'Icon', 'SectionTitle', 'Button', 'Link', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the heading beside its button, over three columns of two rows.',
      'Below 1024px: two columns of three rows.',
      'Below 768px: the button wraps under the heading, and one feature per row.',
    ],
  },
  {
    slug: 'features-bento',
    name: 'Bento Feature Grid',
    description: 'Tiles that show each feature as product UI: a revenue waterfall, churn alerts, a cohort grid, a forecast, data sources, segments and a board pack.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Bento Grid Block for React + Tailwind CSS | VaneUI',
    components: ['Grid3', 'Card', 'Progress', 'Badge', 'AvatarGroup', 'Avatar', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: three columns, with the waterfall and the board pack spanning two.',
      'Below 1024px: two columns, so each wide tile takes a whole row.',
      'Below 768px: one tile per row.',
    ],
  },
  {
    slug: 'stats-band',
    name: 'Stats Band',
    description: 'A heading and a button over four large numbers, each with a label and one line of context, in cells divided by thin lines.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Stats Section Block for React + Tailwind CSS | VaneUI',
    components: ['Grid4', 'PageTitle', 'SectionTitle', 'Button', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: four numbers in a row.',
      'Below 1024px: two numbers per row, with lines between the rows too.',
      'The numbers use tabular figures, so digits line up.',
    ],
  },
  {
    slug: 'testimonial',
    name: 'Testimonial',
    description: 'A large featured quote with the company logo and two results, next to five shorter quotes, each with the person\'s avatar, name and role.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Testimonial Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Avatar', 'Grid3', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: the featured quote spans two columns and two rows beside the other quotes.',
      'Below 1024px: the featured quote takes a whole row over two columns of quotes.',
      'Below 768px: one quote per row. Each quote is a figure, so its caption names the person quoted.',
    ],
  },
  {
    slug: 'pricing',
    name: 'Pricing',
    description: 'Three plans with the price first and a check list each, the popular plan in the accent color, an Enterprise row with a contact and what every plan includes.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Pricing Section Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Badge', 'Button', 'Avatar', 'Divider', 'Grid3', 'PageTitle', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: three cards of equal height, with the buttons on one line.',
      'Below 1024px: the cards stack and each fills the width; the Enterprise row stacks its text over the buttons.',
      'Below 768px: the buttons fill the width. The popular plan also carries a badge, so it does not rely on color alone.',
    ],
  },
  {
    slug: 'pricing-toggle',
    name: 'Pricing With Billing Switch',
    description: 'A monthly and yearly switch over a plan comparison table: prices, yearly totals and buttons in the header, then features grouped by area with checks.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Pricing Toggle Block for React + Tailwind CSS | VaneUI',
    components: ['SegmentedControl', 'Table', 'Badge', 'Button', 'Card', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the whole table fits, four columns with the plan names over their prices.',
      'Below 768px: the table keeps its 720px width and scrolls sideways inside its card.',
      'The switch is a radio group, so the arrow keys move between Monthly and Yearly, and each check has a text for screen readers.',
    ],
  },
  {
    slug: 'faq',
    name: 'FAQ',
    description: 'A heading with a support contact card beside six questions in an accordion, the first one open and one open at a time.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'FAQ Section Block for React + Tailwind CSS | VaneUI',
    components: ['Accordion', 'AccordionItem', 'Card', 'Avatar', 'Button', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: the heading and the contact card in a 384px column beside the questions.',
      'Below 1024px: the heading and the contact card move above the questions.',
      'Each question is a native details element, so the browser opens it with Enter or Space and finds text inside closed answers.',
    ],
  },
  {
    slug: 'install',
    name: 'Install Section',
    description: 'Three numbered steps and guide links beside a dark code window with a language switch, a copy button and a live event status.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Install Section Block for React + Tailwind CSS | VaneUI',
    components: ['SegmentedControl', 'Card', 'IconButton', 'Badge', 'Link', 'Divider', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the steps on the left and the code window on the right.',
      'Below 1024px: the code window moves under the steps.',
      'A long line of code scrolls inside the window, and the copy button copies the code of the selected language.',
    ],
  },
  {
    slug: 'newsletter',
    name: 'Newsletter Signup',
    description: 'A newsletter card with a signup form and the readers\' avatars beside a list of recent issues with dates and reading times.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Newsletter Signup Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Input', 'Label', 'Button', 'Badge', 'AvatarGroup', 'Avatar', 'Link', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: the signup on the left and the recent issues on the right.',
      'Below 1024px: the recent issues move under the signup.',
      'Below 768px: the email field and its button stack, and the button fills the width.',
    ],
  },
  {
    slug: 'cta-band',
    name: 'Call to Action',
    description: 'A dark band with a headline, one line and two buttons beside a corner of the product\'s dark dashboard, the same in light and dark mode.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Call to Action Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Img', 'Button', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: the text on the left and the dashboard peeking in from the lower right.',
      'Below 1024px: the dashboard moves under the text.',
      'Below 768px: the dashboard hides, and the buttons stack and fill the width.',
    ],
  },
  {
    slug: 'blog-grid',
    name: 'Blog Grid',
    description: 'Topic filters, a featured post with a large cover and three post cards, each with a chart cover, a topic, an excerpt, the author and reading time.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Blog Grid Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Img', 'Badge', 'Avatar', 'Button', 'Link', 'Grid3', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the featured post shows its cover beside the text, over three posts in a row.',
      'Below 1024px: the featured cover moves above its text and the posts go to two per row.',
      'Below 768px: one post per row. Each title is a link, so a screen reader lists each post once.',
    ],
  },
  {
    slug: 'footer',
    name: 'Footer',
    description: 'The brand and a newsletter field beside four link columns, then the copyright, a status badge and social buttons.',
    category: 'Marketing',
    kind: 'section',
    seoTitle: 'Footer Block for React + Tailwind CSS | VaneUI',
    components: ['Grid4', 'Link', 'Input', 'Label', 'Button', 'IconButton', 'Badge', 'Divider', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: the brand and the newsletter field beside four link columns.',
      'Below 1024px: the link columns move under the brand.',
      'Below 768px: the links go to two columns, and the status and social buttons wrap under the copyright.',
    ],
  },
  {
    slug: 'sign-in',
    name: 'Sign-In',
    description: 'A split sign-in page: Google and GitHub buttons, email and password with Keep me signed in, beside a customer quote over the product screenshot.',
    category: 'Auth',
    kind: 'page',
    seoTitle: 'Sign-In Form Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Button', 'Checkbox', 'Label', 'Link', 'Divider', 'Grid2', 'Avatar', 'Img', 'Section', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the form on the left, the quote and the screenshot on the right, cut off by the window edges.',
      'Below 1024px: the product side hides and the form fills the window.',
      'Every width: the form stops at 384px wide, and the logo and small print stay at the top and bottom.',
    ],
  },
  {
    slug: 'sign-up',
    name: 'Sign-Up',
    description: 'What the trial gives, three perks and customer avatars, beside a sign-up card with social buttons and a password strength meter.',
    category: 'Auth',
    kind: 'page',
    seoTitle: 'Sign-Up Form Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Button', 'Progress', 'Badge', 'Avatar', 'AvatarGroup', 'Divider', 'Grid2', 'Link', 'Card', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the pitch on the left and the 440px form card on the right.',
      'Below 1024px: the form card moves under the pitch at full width.',
      'The strength bar turns from red to amber to green as the password gets longer and mixes kinds of characters.',
    ],
  },
  {
    slug: 'onboarding-checklist',
    name: 'Onboarding Checklist',
    description: 'Six setup steps with a progress bar, the next step opened with its button, a call with a person and a product tour beside them.',
    category: 'Auth',
    kind: 'section',
    seoTitle: 'Onboarding Checklist Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Progress', 'Checkbox', 'Label', 'Button', 'Badge', 'IconButton', 'Avatar', 'Img', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the steps beside a 320px column with the setup call and the tour.',
      'Below 1024px: the call and the tour move under the steps.',
      'Checking a step crosses it out, moves the bar and opens the next one; the minutes left add up as you go.',
    ],
  },
  {
    slug: 'app-shell',
    name: 'App Shell',
    description: 'A sticky header with the logo, a workspace menu, search, alerts and the account menu over a tab bar, around a page of saved reports with chart previews.',
    category: 'App',
    kind: 'page',
    seoTitle: 'App Shell Layout Block for React + Tailwind CSS | VaneUI',
    components: ['NavLink', 'Menu', 'MenuItem', 'MenuLabel', 'Input', 'Kbd', 'IconButton', 'Button', 'Avatar', 'SegmentedControl', 'Grid3', 'Card', 'Badge', 'Container', 'Stack', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the search field sits in the header and the reports show three per row.',
      'Below 1024px: a search button replaces the field and the reports go to two per row.',
      'Below 768px: the tabs scroll sideways, the account name hides beside its avatar and one report per row.',
    ],
  },
  {
    slug: 'sidebar-workspace',
    name: 'Sidebar With Workspace Switcher',
    description: 'A rail of workspaces beside the current workspace\'s nav: search, links with counts, favorites, a trial card and the account, next to an inbox.',
    category: 'App',
    kind: 'page',
    seoTitle: 'Sidebar Block for React + Tailwind CSS | VaneUI',
    components: ['NavLink', 'Tooltip', 'IconButton', 'Avatar', 'Input', 'Kbd', 'Badge', 'Menu', 'MenuItem', 'MenuLabel', 'Progress', 'Card', 'SegmentedControl', 'Button', 'Divider', 'Stack', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the workspace rail and the sidebar stay in view beside the inbox.',
      'Below 1024px: both hide, and a menu button in the page header holds the links.',
      'The workspace names show in tooltips, and the current workspace carries aria-current.',
    ],
  },
  {
    slug: 'page-header',
    name: 'Page Header',
    description: 'A customer record header: breadcrumb, logo, name with status badges, details, actions with an overflow menu and tabs with counts, over four key numbers.',
    category: 'App',
    kind: 'page',
    seoTitle: 'Page Header Block for React + Tailwind CSS | VaneUI',
    components: ['Breadcrumb', 'BreadcrumbItem', 'Badge', 'Button', 'IconButton', 'Menu', 'MenuItem', 'NavLink', 'Avatar', 'Card', 'Grid4', 'Progress', 'Container', 'Stack', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the name and details on the left, the actions on the right.',
      'Below 1024px: the actions move under the name and the numbers go to two per row.',
      'Below 768px: the details wrap and the tabs scroll sideways.',
    ],
  },
  {
    slug: 'settings',
    name: 'Settings',
    description: 'Grouped section links beside a profile form, email alert switches and a delete account card, with the sections as tabs on small screens.',
    category: 'App',
    kind: 'page',
    seoTitle: 'Settings Page Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Switch', 'NavLink', 'Avatar', 'Button', 'Badge', 'Card', 'Grid2', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the section links stay in a 224px column beside the forms.',
      'Below 1024px: the sections turn into a row of tabs above the forms.',
      'Below 768px: the profile fields go to one column, and each alert keeps its switch on the right.',
    ],
  },
  {
    slug: 'team-members',
    name: 'Team Members',
    description: 'Seat, invite and two-step numbers, an invite form with a role, a member table with avatars, role selects and actions, and pending invites.',
    category: 'App',
    kind: 'page',
    seoTitle: 'Team Members Block for React + Tailwind CSS | VaneUI',
    components: ['Table', 'Select', 'Avatar', 'Badge', 'Menu', 'MenuItem', 'IconButton', 'Input', 'Button', 'SegmentedControl', 'Progress', 'Grid3', 'Card', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '768px and up: the invite field, role and button share one row, over the member table.',
      'Below 768px: the invite form stacks, the numbers go to one column and the table scrolls sideways in its card.',
      'The owner shows a badge instead of a role select, and every select and menu is named after its member.',
    ],
  },
  {
    slug: 'billing',
    name: 'Billing',
    description: 'The current plan with its price and usage bars, a payment card with billing details, and a table of invoices with status and downloads.',
    category: 'App',
    kind: 'page',
    seoTitle: 'Billing Page Block for React + Tailwind CSS | VaneUI',
    components: ['Table', 'Progress', 'Badge', 'Button', 'IconButton', 'Card', 'Divider', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the plan and usage beside the payment method.',
      'Below 1024px: the payment method moves under the plan.',
      'Below 768px: the invoice table scrolls sideways inside its card, and the usage close to its limit turns amber with a note.',
    ],
  },
  {
    slug: 'list-detail',
    name: 'List and Detail',
    description: 'A support inbox: conversations with avatars, tags and unread marks beside a thread with notes, files, a reply box and the customer\'s details.',
    category: 'App',
    kind: 'page',
    seoTitle: 'List and Detail Block for React + Tailwind CSS | VaneUI',
    components: ['NavLink', 'Avatar', 'Badge', 'SegmentedControl', 'Input', 'Textarea', 'Card', 'Button', 'IconButton', 'Progress', 'Divider', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1280px and up: the list, the conversation and the customer card side by side.',
      'Below 1280px: the customer card hides; below 1024px the list and the conversation are two screens, with a back button.',
      'Below 768px: the snooze button and the agent avatar hide, and the reply box keeps Send in view.',
    ],
  },
  {
    slug: 'form-sections',
    name: 'Form With Sections',
    description: 'A long report form in four titled sections: details, data with option cards, schedule and sharing, ending in a save bar that stays in view.',
    category: 'Forms',
    kind: 'section',
    seoTitle: 'Form Layout Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Checkbox', 'SegmentedControl', 'Select', 'Input', 'Avatar', 'IconButton', 'Badge', 'Breadcrumb', 'Card', 'Grid2', 'Button', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: each section title sits in a 256px column beside its card of fields.',
      'Below 1024px: the section titles move above their cards.',
      'The save bar sticks to the bottom of the window; on phones it keeps only the two buttons.',
    ],
  },
  {
    slug: 'field-addons',
    name: 'Field Add-Ons',
    description: 'Alert and API settings: a percent, a price with its unit, a Slack channel, a key with show and copy, beside a live preview of the alert.',
    category: 'Forms',
    kind: 'section',
    seoTitle: 'Input Add-Ons Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Input', 'Kbd', 'IconButton', 'Badge', 'Button', 'Card', 'Grid2', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1280px and up: the two settings cards beside a 320px preview of the Slack alert.',
      'Below 1280px: the preview moves under the settings.',
      'Below 768px: the search fills the width under the title, and each field takes a row.',
    ],
  },
  {
    slug: 'profile',
    name: 'Profile Form',
    description: 'A profile form with photo, title, team, location, bio and status, beside a live preview of the profile card teammates see.',
    category: 'Forms',
    kind: 'section',
    seoTitle: 'Profile Form Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'SegmentedControl', 'Avatar', 'Badge', 'Button', 'Card', 'Grid2', 'Grid3', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the form beside a 320px preview that stays in view.',
      'Below 1024px: the preview moves under the form.',
      'The preview changes as you type: the name, title, location, bio and status badge.',
    ],
  },
  {
    slug: 'revenue-dashboard',
    name: 'Revenue Dashboard',
    description: 'A full app screen: a sidebar, stat cards with trend lines, a revenue chart beside a plan split, and a customer table.',
    category: 'Data',
    kind: 'page',
    seoTitle: 'Revenue Dashboard Block for React + Tailwind CSS | VaneUI',
    components: ['Table', 'Grid4', 'Card', 'NavLink', 'SegmentedControl', 'Progress', 'Badge', 'Avatar', 'AvatarGroup', 'Breadcrumb', 'Menu', 'Input', 'Checkbox', 'Button', 'IconButton', 'Row', 'Col', 'Stack', 'Title', 'Text'],
    adapts: [
      '1280px and up: the sidebar sits beside the page, four stat cards share a row and the chart sits beside the plan split.',
      'Below 1280px: the sidebar links move into a menu button in the top bar.',
      'Below 1024px: two stat cards per row, the plan split moves under the chart and the table scrolls inside its card.',
      'Below 768px: the breadcrumb, the chart tooltip and the trend lines hide, and the header buttons wrap under the title.',
    ],
  },
  {
    slug: 'dashboard',
    name: 'Dashboard',
    description: 'A retention dashboard with an icon rail: four key numbers, a cohort grid, churn reasons as bars and a list of accounts at risk.',
    category: 'Data',
    kind: 'page',
    seoTitle: 'Dashboard Block for React + Tailwind CSS | VaneUI',
    components: ['Table', 'Tooltip', 'IconButton', 'Grid4', 'Card', 'Progress', 'Badge', 'Avatar', 'SegmentedControl', 'Menu', 'MenuItem', 'Button', 'Stack', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1280px and up: the cohort grid sits beside the churn reasons.',
      'Below 1280px: the churn reasons move under the cohort grid; below 1024px a menu button replaces the rail and the numbers go to two per row.',
      'Below 768px: the cohort grid scrolls sideways and each account at risk stacks its numbers under its name.',
    ],
  },
  {
    slug: 'stat-cards',
    name: 'Stat Cards',
    description: 'Eight ways to show a number: with a trend line, a goal, daily bars, a comparison, a split by plan, a ring gauge, top movers and a row of counts.',
    category: 'Data',
    kind: 'section',
    parts: ['stat-bars', 'stat-comparison', 'stat-gauge', 'stat-goal', 'stat-group', 'stat-movers', 'stat-split', 'stat-trend'],
    seoTitle: 'Stat Cards Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Grid4', 'Grid3', 'Badge', 'Progress', 'Avatar', 'SegmentedControl', 'IconButton', 'Stack', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: four cards, then three, then a band of four counts.',
      'Below 1024px: two cards per row, and the split, gauge and movers cards take a whole row each.',
      'Below 768px: one card per row; the numbers use tabular figures so they line up.',
    ],
  },
  {
    slug: 'stat-trend',
    name: 'Stat Card with Trend Line',
    description: 'Recurring revenue with its change this month, a menu button and a filled line of the last ten days that stretches with the card.',
    category: 'Data',
    kind: 'card',
    cardWidth: 320,
    seoTitle: 'Stat Card with Trend Line for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Badge', 'IconButton', 'Title', 'Text', 'Row'],
    adapts: [
      'The line stretches to the card\'s width and keeps its height.',
      'In a narrow slot the change badge wraps under the number.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'stat-goal',
    name: 'Goal Progress Card',
    description: 'New customers against a goal of 120: the count, a progress bar in the accent color, how many are left and the days left.',
    category: 'Data',
    kind: 'card',
    cardWidth: 320,
    seoTitle: 'Goal Progress Card for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Progress', 'Title', 'Text', 'Row'],
    adapts: [
      'The progress bar fills the card\'s width.',
      'The two notes under the bar sit at its two ends.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'stat-bars',
    name: 'Stat Card with Daily Bars',
    description: 'Trials started this week with the change on last week and a bar per day, the latest day in the full accent color.',
    category: 'Data',
    kind: 'card',
    cardWidth: 320,
    seoTitle: 'Stat Card with Daily Bars for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Badge', 'Title', 'Text', 'Row', 'Col'],
    adapts: [
      'The seven bars share the card\'s width, each with its day under it.',
      'Bar heights follow the values, so the card needs no chart library.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'stat-comparison',
    name: 'Period Comparison Card',
    description: 'Revenue per account this month and last month as two bars side by side, with the drop and a line on why it moved.',
    category: 'Data',
    kind: 'card',
    cardWidth: 320,
    seoTitle: 'Period Comparison Card for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Badge', 'Title', 'Text', 'Row', 'Col'],
    adapts: [
      'Each bar is as long as its month\'s value, against the same scale.',
      'In a narrow slot the change badge wraps under the number.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'stat-split',
    name: 'Revenue Split Card',
    description: 'Recurring revenue by plan as one segmented bar in shades of the accent, with a legend that gives each plan its share.',
    category: 'Data',
    kind: 'card',
    cardWidth: 400,
    seoTitle: 'Revenue Split Card for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Text', 'Row', 'Col'],
    adapts: [
      'The bar fills the card\'s width; each segment is as long as its share.',
      'The bar has a text alternative that lists every share.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'stat-gauge',
    name: 'Ring Gauge Card',
    description: 'Net revenue retention on a ring that fills toward a target, with the last four quarters in a row of cells under it.',
    category: 'Data',
    kind: 'card',
    cardWidth: 400,
    seoTitle: 'Ring Gauge Card for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Grid4', 'Title', 'Text', 'Row', 'Col'],
    adapts: [
      'The ring keeps its size and the text beside it takes the rest of the width.',
      'The four quarters share the width, split by lines.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'stat-movers',
    name: 'Top Movers Card',
    description: 'The three accounts that changed revenue most this month, each with an avatar, what changed and the amount in green or red.',
    category: 'Data',
    kind: 'card',
    cardWidth: 400,
    seoTitle: 'Top Movers Card for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Avatar', 'Text', 'Row', 'Col'],
    adapts: [
      'A long account name or note ends in an ellipsis instead of pushing the amount out.',
      'The amounts stay on one line at the end of each row.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'stat-group',
    name: 'Grouped Stats Card',
    description: 'Four small numbers for today in one card, split by lines: signups, upgrades, cancellations and refunds, each with a note.',
    category: 'Data',
    kind: 'card',
    cardWidth: 960,
    seoTitle: 'Grouped Stats Card for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Grid4', 'Title', 'Text', 'Col'],
    adapts: [
      '1024px and up: the four numbers in one row.',
      'Below 1024px: two rows of two.',
      'Numbers use tabular figures, so they keep their width as they change.',
    ],
  },
  {
    slug: 'data-table',
    name: 'Data Table',
    description: 'A subscriptions table with view tabs, search, filters, row selection with bulk actions, health bars and pagination, as one card per row on a phone.',
    category: 'Data',
    kind: 'section',
    seoTitle: 'Data Table Block for React + Tailwind CSS | VaneUI',
    components: ['Table', 'Checkbox', 'NavLink', 'Badge', 'Progress', 'Avatar', 'Input', 'Button', 'IconButton', 'Menu', 'MenuItem', 'Card', 'Stack', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '768px and up: the full table with ten columns, which scrolls sideways when it does not fit.',
      'Below 768px: each account becomes a card with its plan, revenue, status and health.',
      'Selecting rows swaps the search field for the count and the bulk actions, and the selected rows take the accent tint.',
    ],
  },
  {
    slug: 'activity-feed',
    name: 'Activity Feed',
    description: 'A timeline grouped by day with avatars and event icons, a quoted comment, a plan change, a failed payment with actions, and a weekly summary beside it.',
    category: 'Data',
    kind: 'page',
    seoTitle: 'Activity Feed Block for React + Tailwind CSS | VaneUI',
    components: ['Avatar', 'AvatarGroup', 'Badge', 'Card', 'Input', 'Button', 'SegmentedControl', 'Divider', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the timeline beside the weekly numbers and the most active people.',
      'Below 1024px: the summary cards move under the timeline.',
      'Each day is an ordered list, and the line between events runs down beside the marks.',
    ],
  },
  {
    slug: 'product-grid',
    name: 'Product Grid',
    description: 'Eight products with photos, sale and new badges, prices, glaze swatches and ratings, under category filters and a sort menu.',
    category: 'E-commerce',
    kind: 'section',
    seoTitle: 'Product Grid Block for React + Tailwind CSS | VaneUI',
    components: ['Grid4', 'Img', 'Badge', 'Chip', 'Select', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: four products per row.',
      'Below 1024px: three per row, then two below 768px.',
      'The category chips filter the grid and the sort menu reorders it, and the count updates for screen readers.',
    ],
  },
  {
    slug: 'product-page',
    name: 'Product Page',
    description: 'A gallery with four views per glaze, the price, glaze and size choices, a quantity stepper, details in an accordion and related products.',
    category: 'E-commerce',
    kind: 'page',
    seoTitle: 'Product Page Block for React + Tailwind CSS | VaneUI',
    components: ['Img', 'RadioGroup', 'Radio', 'SegmentedControl', 'IconButton', 'Button', 'Accordion', 'AccordionItem', 'Card', 'Grid4', 'Breadcrumb', 'Link', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the gallery and the details side by side.',
      'Below 1024px: the details move under the gallery, and the related products go to two per row on phones.',
      'Picking a glaze swaps every picture, and the button shows the price for the quantity.',
    ],
  },
  {
    slug: 'cart',
    name: 'Shopping Cart',
    description: 'Cart items with photos, stock notes, quantity steppers and remove, a free shipping bar and a gift option, beside the order summary.',
    category: 'E-commerce',
    kind: 'page',
    seoTitle: 'Shopping Cart Block for React + Tailwind CSS | VaneUI',
    components: ['Img', 'Progress', 'IconButton', 'Button', 'Checkbox', 'Label', 'Input', 'Divider', 'Link', 'Card', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the items beside a 384px summary that stays in view.',
      'Below 1024px: the summary moves under the items at full width.',
      'Changing a quantity updates the line, the totals and how far the cart is from free shipping.',
    ],
  },
  {
    slug: 'checkout',
    name: 'Checkout',
    description: 'Contact, address, delivery dates as radio cards and card payment, beside the order with photos and quantity badges and a total that updates.',
    category: 'E-commerce',
    kind: 'page',
    seoTitle: 'Checkout Form Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'RadioGroup', 'Radio', 'Checkbox', 'Label', 'Input', 'Img', 'Badge', 'Breadcrumb', 'Card', 'Grid2', 'Button', 'Divider', 'Link', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the form beside a 384px order summary that stays in view.',
      'Below 1024px: the summary moves under the form.',
      'Express delivery adds its price to the total and the pay button; unticking the billing box adds a billing address field.',
    ],
  },
  {
    slug: 'empty-states',
    name: 'Empty States',
    description: 'Four empty states with drawings in the accent colour: no reports yet, no search results with its filters, nothing connected, and all caught up.',
    category: 'Feedback',
    kind: 'section',
    parts: ['empty-connect', 'empty-done', 'empty-reports', 'empty-search'],
    seoTitle: 'Empty State Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Button', 'Chip', 'Link', 'Grid2', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '768px and up: two states per row.',
      'Below 768px: one per row.',
      'The drawings use the accent and the text colour, so they follow a seed colour and dark mode.',
    ],
  },
  {
    slug: 'empty-reports',
    name: 'No Reports Empty State',
    description: 'An empty state for a list with nothing in it yet: a drawing, what a report does and two ways to make the first one.',
    category: 'Feedback',
    kind: 'card',
    cardWidth: 600,
    seoTitle: 'No Reports Empty State for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Button', 'Title', 'Text', 'Row', 'Col'],
    adapts: [
      'The card is at least 384px tall and centers its content; the drawing takes the accent and text colors, so it follows dark mode.',
      'In a narrow slot the two buttons wrap and stay centered.',
    ],
  },
  {
    slug: 'empty-search',
    name: 'No Results Empty State',
    description: 'An empty search result that names the two filters behind it, as chips that remove them, and a button that clears them all.',
    category: 'Feedback',
    kind: 'card',
    cardWidth: 600,
    seoTitle: 'No Results Empty State for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Chip', 'Button', 'Title', 'Text', 'Row', 'Col'],
    adapts: [
      'The card is at least 384px tall and centers its content; the drawing takes the accent and text colors, so it follows dark mode.',
      'Each filter chip is a button named for the filter it removes.',
    ],
  },
  {
    slug: 'empty-connect',
    name: 'Connect Integration Empty State',
    description: 'A first-run card that asks to connect billing: one main integration, two others side by side and a CSV upload for the rest.',
    category: 'Feedback',
    kind: 'card',
    cardWidth: 600,
    seoTitle: 'Connect Integration Empty State for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Button', 'Link', 'Title', 'Text', 'Row', 'Col'],
    adapts: [
      'The card is at least 384px tall and centers its content; the drawing takes the accent and text colors, so it follows dark mode.',
      'The buttons stop at 256px wide, so they keep their shape in a wide slot.',
    ],
  },
  {
    slug: 'empty-done',
    name: 'All Caught Up Empty State',
    description: 'A done state for an alerts inbox: when the last alert came, where the next one will show and a button to the alert rules.',
    category: 'Feedback',
    kind: 'card',
    cardWidth: 600,
    seoTitle: 'All Caught Up Empty State for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Button', 'Title', 'Text', 'Col'],
    adapts: [
      'The card is at least 384px tall and centers its content; the drawing takes the accent and text colors, so it follows dark mode.',
      'The text stops at 384px wide, so the lines stay short in a wide slot.',
    ],
  },
  {
    slug: 'loading',
    name: 'Loading State',
    description: 'A reports page with the skeleton prop on: key numbers, report cards, avatars and buttons drawn as placeholders of the same size.',
    category: 'Feedback',
    kind: 'page',
    seoTitle: 'Loading Skeleton Block for React + Tailwind CSS | VaneUI',
    components: ['Skeleton', 'Card', 'Badge', 'Avatar', 'AvatarGroup', 'Button', 'SegmentedControl', 'Grid4', 'Grid3', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      'Every width: the placeholders take the size of the real content, so nothing moves when it loads.',
      'Below 1024px: the numbers go to two per row; below 768px the reports go to one per row.',
      'Charts are not components, so a Skeleton box of the same height stands in for each one.',
    ],
  },
  {
    slug: 'cookie',
    name: 'Cookie Consent',
    description: 'A cookie card pinned to the bottom with Reject, Accept and Choose; Choose opens a dialog with a switch, a note and a count per kind.',
    category: 'Feedback',
    kind: 'section',
    seoTitle: 'Cookie Consent Banner Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Button', 'Badge', 'Modal', 'ModalHeader', 'ModalBody', 'ModalFooter', 'Switch', 'Label', 'Link', 'Section', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '768px and up: the card sits in the bottom left corner, at most 448px wide.',
      'Below 768px: the card fills the width at the bottom of the screen.',
      'Reject all and Accept all carry the same weight, and the necessary cookies show as always on.',
    ],
  },
  {
    slug: 'ai-chat',
    name: 'AI Chat',
    description: 'An assistant answer with a bar chart by plan, a table of lost accounts, linked sources, actions and follow-ups, and a prompt box at the bottom.',
    category: 'AI',
    kind: 'page',
    seoTitle: 'AI Chat Interface Block for React + Tailwind CSS | VaneUI',
    components: ['Textarea', 'Table', 'Card', 'Chip', 'Avatar', 'IconButton', 'Button', 'Tooltip', 'Select', 'Kbd', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      'Every width: the conversation stops at 768px wide, centered.',
      'Below 768px: the workspace menu hides and the account table scrolls sideways in its card.',
      'The prompt box stays at the bottom of the screen and grows with its text.',
    ],
  },
  {
    slug: 'suggested-prompts',
    name: 'Suggested Prompts',
    description: 'A greeting with three numbers that moved, a prompt box with source toggles, four starter prompts and a list of recent chats.',
    category: 'AI',
    kind: 'page',
    seoTitle: 'AI Prompt Suggestions Block for React + Tailwind CSS | VaneUI',
    components: ['Textarea', 'Card', 'Chip', 'Badge', 'IconButton', 'Link', 'Grid2', 'Grid3', 'PageTitle', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '768px and up: the numbers in a row of three and the prompts in two columns.',
      'Below 768px: one number and one prompt per row.',
      'Each source chip is a toggle button with aria-pressed.',
    ],
  },
];

/** A block's page */
export const blockHref = (slug: string) => `/blocks/${slug}`;

/** The gallery, or the index page of one kind */
export const blockKindHref = (kind?: BlockKind) => (kind ? `/blocks/${BLOCK_KIND_SLUGS[kind]}` : '/blocks');

/** The pages and sections built from this block */
export const usedIn = (slug: string) => BLOCKS.filter(b => b.parts?.includes(slug));

/** The blocks this one is built from */
export const partsOf = (block: BlockMeta) => (block.parts ?? []).map(slug => findBlock(slug)).filter((b): b is BlockMeta => !!b);

/** A block's bare preview page: the block alone, in one theme */
export const blockPreviewHref = (slug: string, theme: BlockTheme) => `/blocks/${slug}/preview/${theme}`;

export const findBlock = (slug: string) => BLOCKS.find(b => b.slug === slug);

export const isBlockTheme = (value: string): value is BlockTheme =>
  (BLOCK_THEMES as readonly string[]).includes(value);
