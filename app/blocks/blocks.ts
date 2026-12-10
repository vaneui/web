// The blocks gallery: one entry per copy-paste block in app/blocks/library/<slug>.tsx.
// Plain data, no React, so the sitemap, search and llms.txt can import it.

export type BlockCategory = 'Marketing' | 'Auth' | 'App' | 'Forms' | 'Data' | 'E-commerce' | 'Feedback' | 'AI';

export interface BlockMeta {
  /** URL segment and file name: /blocks/<slug>, app/blocks/library/<slug>.tsx */
  slug: string;
  /** Page name, in title case */
  name: string;
  /** One sentence for the gallery card, the page intro and the meta description */
  description: string;
  category: BlockCategory;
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

export const BLOCK_THEMES = ['light', 'dark'] as const;
export type BlockTheme = typeof BLOCK_THEMES[number];

export const BLOCKS: BlockMeta[] = [
  {
    slug: 'landing',
    name: 'Landing Page',
    description: 'A whole product page: header, a hero over the product screenshot, customer logos, three features, a quote with four numbers, a dark call to action and a footer.',
    category: 'Marketing',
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
    description: 'One narrow card centered in the window, with the email and password form in one column.',
    category: 'Auth',
    seoTitle: 'Sign-In Form Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Button', 'Link', 'Card', 'Section', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      'Every width: the card stays centered in the window and stops at 384px wide.',
      '390px: the card fills the width, inside the section padding.',
      'The minimum height uses dynamic viewport units, so a phone keyboard does not hide the button.',
    ],
  },
  {
    slug: 'sign-up',
    name: 'Sign-Up',
    description: 'GitHub and SSO buttons, a divider, then the work email form, in one narrow card centered in the window.',
    category: 'Auth',
    seoTitle: 'Sign-Up Form Block for React + Tailwind CSS | VaneUI',
    components: ['Button', 'Divider', 'Field', 'Link', 'Card', 'Section', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      'Every width: the card stays centered in the window and stops at 384px wide.',
      '390px: the card fills the width, inside the section padding.',
      'Every control is the same height, so the providers, the field and the submit button line up.',
    ],
  },
  {
    slug: 'onboarding-checklist',
    name: 'Onboarding Checklist',
    description: 'A progress bar over five setup tasks with checkboxes and links, and a button that dismisses the card.',
    category: 'Auth',
    seoTitle: 'Onboarding Checklist Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Progress', 'Checkbox', 'Label', 'Link', 'IconButton', 'Section', 'Container', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      'Every width: one card, at most 576px wide.',
      'Checking a task crosses it out, hides its link and moves the progress bar.',
      'The link of a long task stays on one line while the task text wraps.',
    ],
  },
  {
    slug: 'app-shell',
    name: 'App Shell',
    description: 'A sticky header with the logo, a workspace menu, search, alerts and the account menu over a tab bar, around a page of saved reports with chart previews.',
    category: 'App',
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
    description: 'A long form split into titled sections, each a card of fields with two per row, ending in a bar with the buttons.',
    category: 'Forms',
    seoTitle: 'Form Layout Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Card', 'Grid2', 'Button', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: each section title sits in a 256px column beside its card of fields.',
      'Below 1024px: the section titles move above their cards.',
      'Below 768px: paired fields stack, and the buttons stack and fill the width.',
    ],
  },
  {
    slug: 'field-addons',
    name: 'Field Add-Ons',
    description: 'A search field with a shortcut, an address prefix, a price with its unit, a percent field and a key with a show button.',
    category: 'Forms',
    seoTitle: 'Input Add-Ons Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'Input', 'Kbd', 'IconButton', 'Card', 'Grid2', 'Button', 'Section', 'Container', 'PageTitle', 'Row', 'Col'],
    adapts: [
      '768px and up: the search sits beside the page title and the fields go two to a row.',
      'Below 768px: the search fills the width under the title, and each field takes a row.',
      'Each field reserves the measured width of its prefix or suffix, so typed text never runs under it.',
    ],
  },
  {
    slug: 'profile',
    name: 'Profile Form',
    description: 'An avatar with change and remove buttons, first and last name, a username with an @ prefix and a bio.',
    category: 'Forms',
    seoTitle: 'Profile Form Block for React + Tailwind CSS | VaneUI',
    components: ['Avatar', 'Field', 'Grid2', 'Button', 'Card', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Text'],
    adapts: [
      '768px and up: first and last name share a row, in a card at most 672px wide.',
      'Below 768px: the names stack, and Cancel and Save stack and fill the width.',
      'The photo buttons wrap under each other beside the avatar when the row is narrow.',
    ],
  },
  {
    slug: 'revenue-dashboard',
    name: 'Revenue Dashboard',
    description: 'A full app screen: a sidebar, stat cards with trend lines, a revenue chart beside a plan split, and a customer table.',
    category: 'Data',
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
    seoTitle: 'Stat Cards Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Grid4', 'Grid3', 'Badge', 'Progress', 'Avatar', 'SegmentedControl', 'IconButton', 'Stack', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: four cards, then three, then a band of four counts.',
      'Below 1024px: two cards per row, and the split, gauge and movers cards take a whole row each.',
      'Below 768px: one card per row; the numbers use tabular figures so they line up.',
    ],
  },
  {
    slug: 'data-table',
    name: 'Data Table',
    description: 'A subscriptions table with view tabs, search, filters, row selection with bulk actions, health bars and pagination, as one card per row on a phone.',
    category: 'Data',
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
    description: 'Eight products with a square shot, the name, the price, color swatches and a sale badge, under a sort menu.',
    category: 'E-commerce',
    seoTitle: 'Product Grid Block for React + Tailwind CSS | VaneUI',
    components: ['Grid4', 'Card', 'Badge', 'Icon', 'Select', 'SectionTitle', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: four products per row.',
      'Below 1024px: three per row, then two below 768px.',
      'Each product is one link, and a sale price shows the old price struck through beside it.',
    ],
  },
  {
    slug: 'product-page',
    name: 'Product Page',
    description: 'A gallery with thumbnails beside the price, color and size choices, quantity and an Add to cart button.',
    category: 'E-commerce',
    seoTitle: 'Product Page Block for React + Tailwind CSS | VaneUI',
    components: ['RadioGroup', 'Radio', 'SegmentedControl', 'Select', 'Button', 'Card', 'Grid4', 'Breadcrumb', 'List', 'Link', 'PageTitle', 'Label', 'Text'],
    adapts: [
      '1024px and up: the gallery and the details side by side.',
      'Below 1024px: the details move under the gallery.',
      'A sold-out size stays in the size switch, disabled, so the size range is still clear.',
    ],
  },
  {
    slug: 'cart',
    name: 'Shopping Cart',
    description: 'Cart items with quantity and remove, beside an order summary with a promo code and the checkout button.',
    category: 'E-commerce',
    seoTitle: 'Shopping Cart Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Select', 'IconButton', 'Input', 'Divider', 'Button', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the items beside a 384px summary card.',
      'Below 1024px: the summary moves under the items at full width.',
      'Long item names wrap while the price stays on the right.',
    ],
  },
  {
    slug: 'checkout',
    name: 'Checkout',
    description: 'Contact, address, delivery options as radio cards and payment fields, beside an order summary that updates.',
    category: 'E-commerce',
    seoTitle: 'Checkout Form Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'RadioGroup', 'Radio', 'Card', 'Grid2', 'Button', 'Divider', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the form beside a 384px summary that stays in view while the form scrolls.',
      'Below 1024px: the summary moves under the form.',
      'Below 768px: paired fields stack. Picking Express adds its price to the summary and the pay button.',
    ],
  },
  {
    slug: 'empty-states',
    name: 'Empty States',
    description: 'Three empty states, first run, no results and no access, each with an icon, a title, one line and an action.',
    category: 'Feedback',
    seoTitle: 'Empty State Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Icon', 'Button', 'Grid3', 'Section', 'Container', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the three states side by side.',
      'Below 1024px: two per row, then one below 768px.',
      'Only the first-run state has a filled button: it is the one place where the next step is new work.',
    ],
  },
  {
    slug: 'loading',
    name: 'Loading State',
    description: 'A projects page with the skeleton prop on: the same layout drawn as placeholders while the data loads.',
    category: 'Feedback',
    seoTitle: 'Loading Skeleton Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Progress', 'AvatarGroup', 'Avatar', 'Badge', 'Button', 'Grid3', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      'Every width: the placeholders take the size of the real content, so nothing moves when it loads.',
      'Below 1024px: two cards per row, then one below 768px.',
      'A hidden status line tells screen readers that the projects are loading.',
    ],
  },
  {
    slug: 'cookie',
    name: 'Cookie Consent',
    description: 'A card pinned to the bottom with Accept, Reject and Choose; Choose opens a dialog with a switch per kind of cookie.',
    category: 'Feedback',
    seoTitle: 'Cookie Consent Banner Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Button', 'Modal', 'ModalHeader', 'ModalBody', 'ModalFooter', 'Switch', 'Label', 'Link', 'Section', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '768px and up: the card sits in the bottom left corner, at most 448px wide.',
      'Below 768px: the card fills the width at the bottom of the screen.',
      'Accept all and Reject all look the same, so neither is the easier choice.',
    ],
  },
  {
    slug: 'ai-chat',
    name: 'AI Chat',
    description: 'A model picker, a question, an answer with steps, code and actions, and a prompt box pinned to the bottom.',
    category: 'AI',
    seoTitle: 'AI Chat Interface Block for React + Tailwind CSS | VaneUI',
    components: ['Textarea', 'Card', 'Avatar', 'List', 'ListItem', 'Code', 'IconButton', 'Select', 'Chip', 'Kbd', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      'Every width: the conversation stops at 768px wide, centered.',
      'The prompt box stays at the bottom of the screen and grows with its text.',
      'Below 768px: the Enter hint hides, and a long API call scrolls inside its box.',
    ],
  },
  {
    slug: 'suggested-prompts',
    name: 'Suggested Prompts',
    description: 'A greeting, a prompt box and four starter prompts in two columns, centered on an empty screen.',
    category: 'AI',
    seoTitle: 'AI Prompt Suggestions Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Grid2', 'Textarea', 'IconButton', 'Avatar', 'PageTitle', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '768px and up: the four prompts in two columns under the prompt box.',
      'Below 768px: one prompt per row.',
      'Each prompt is a button, so it works with the keyboard like the rest of the form.',
    ],
  },
];

/** A block's page */
export const blockHref = (slug: string) => `/blocks/${slug}`;

/** A block's bare preview page: the block alone, in one theme */
export const blockPreviewHref = (slug: string, theme: BlockTheme) => `/blocks/${slug}/preview/${theme}`;

export const findBlock = (slug: string) => BLOCKS.find(b => b.slug === slug);

export const isBlockTheme = (value: string): value is BlockTheme =>
  (BLOCK_THEMES as readonly string[]).includes(value);
