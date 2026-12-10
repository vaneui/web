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
    description: 'A sticky header, a sidebar of navigation links and the page content, with a menu button in place of the sidebar on small screens.',
    category: 'App',
    seoTitle: 'App Shell Layout Block for React + Tailwind CSS | VaneUI',
    components: ['NavLink', 'Menu', 'MenuItem', 'IconButton', 'Button', 'PageTitle', 'Row', 'Col', 'Stack', 'Text'],
    adapts: [
      '1024px and up: a 240px sidebar of links beside the page content.',
      'Below 1024px: the sidebar hides and a menu button in the header opens the same links.',
      'The header stays on top while the page scrolls.',
    ],
  },
  {
    slug: 'sidebar-workspace',
    name: 'Sidebar With Workspace Switcher',
    description: 'A workspace menu on top, links with counts, a projects group and the signed-in account at the bottom.',
    category: 'App',
    seoTitle: 'Sidebar Block for React + Tailwind CSS | VaneUI',
    components: ['NavLink', 'Menu', 'MenuItem', 'MenuLabel', 'Badge', 'Avatar', 'Button', 'IconButton', 'Divider', 'PageTitle', 'Row', 'Col', 'Stack', 'Text'],
    adapts: [
      '768px and up: a 256px sidebar beside the page.',
      'Below 768px: the sidebar fills the screen, as it would inside a menu page.',
      'Long names in the account row end in an ellipsis instead of pushing the menu button out.',
    ],
  },
  {
    slug: 'page-header',
    name: 'Page Header',
    description: 'A breadcrumb, the page title with a status, a meta line, buttons with an overflow menu, and a row of tabs.',
    category: 'App',
    seoTitle: 'Page Header Block for React + Tailwind CSS | VaneUI',
    components: ['Breadcrumb', 'BreadcrumbItem', 'PageTitle', 'Badge', 'Button', 'IconButton', 'Menu', 'MenuItem', 'NavLink', 'Section', 'Container', 'Row', 'Col', 'Text'],
    adapts: [
      '1024px and up: the title and the buttons share one row.',
      'When the row runs out of space the buttons wrap under the title, and the meta items wrap onto more lines.',
      'The tabs scroll sideways on narrow screens instead of wrapping.',
    ],
  },
  {
    slug: 'settings',
    name: 'Settings',
    description: 'Section navigation beside a column of forms, with the sections turning into a row of tabs on small screens.',
    category: 'App',
    seoTitle: 'Settings Page Block for React + Tailwind CSS | VaneUI',
    components: ['Field', 'NavLink', 'Card', 'Grid2', 'Button', 'Section', 'Container', 'PageTitle', 'SectionTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the section links sit in a sidebar beside forms at most 672px wide.',
      'Below 1024px: the links become a row of tabs above the forms that scrolls sideways.',
      'Below 768px: first and last name stack, and the buttons stack and fill the width.',
    ],
  },
  {
    slug: 'team-members',
    name: 'Team Members',
    description: 'An invite form over a table of members with avatars, a role select, status and a menu of actions.',
    category: 'App',
    seoTitle: 'Team Members Block for React + Tailwind CSS | VaneUI',
    components: ['Table', 'Avatar', 'Select', 'Badge', 'Menu', 'MenuItem', 'IconButton', 'Input', 'Button', 'Card', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Text'],
    adapts: [
      '768px and up: the invite field, the role and the button in one row, and every column of the table.',
      'Below 768px: the invite form stacks, and the table drops the status and last-active columns.',
      'The owner keeps a disabled role select and cannot be removed.',
    ],
  },
  {
    slug: 'billing',
    name: 'Billing',
    description: 'The current plan with usage bars, the payment method, and a table of invoices with downloads.',
    category: 'App',
    seoTitle: 'Billing Page Block for React + Tailwind CSS | VaneUI',
    components: ['Card', 'Progress', 'Table', 'Badge', 'Button', 'IconButton', 'Link', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: the plan card beside a 320px payment card.',
      'Below 1024px: the payment card moves under the plan at full width.',
      'Below 768px: the invoice table drops the status column, and amounts stay right-aligned.',
    ],
  },
  {
    slug: 'list-detail',
    name: 'List and Detail',
    description: 'A message list beside the open message, split into two screens with a back button on small screens.',
    category: 'App',
    seoTitle: 'List and Detail Block for React + Tailwind CSS | VaneUI',
    components: ['NavLink', 'Input', 'Button', 'PageTitle', 'Row', 'Col', 'Stack', 'Text'],
    adapts: [
      '1024px and up: a 320px message list beside the selected message.',
      'Below 1024px: one pane at a time, the list or the message, with a back button on the message.',
      'Long subjects end in an ellipsis instead of widening the list.',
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
    description: 'A header with a period picker, a row of stat cards, a chart beside a short list, and an activity table.',
    category: 'Data',
    seoTitle: 'Dashboard Block for React + Tailwind CSS | VaneUI',
    components: ['Grid4', 'Card', 'Table', 'Badge', 'Select', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: four stat cards in a row, and the chart beside a 320px customer list.',
      'Below 1024px: two stat cards per row, and the list moves under the chart at full width.',
      'On narrow screens the table scrolls inside its card, never the page.',
    ],
  },
  {
    slug: 'stat-cards',
    name: 'Stat Cards',
    description: 'Four numbers with change badges and trend lines under a period switch, then a list of recent activity.',
    category: 'Data',
    seoTitle: 'Stat Cards Block for React + Tailwind CSS | VaneUI',
    components: ['Grid4', 'Card', 'Badge', 'SegmentedControl', 'Avatar', 'Link', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Title', 'Text'],
    adapts: [
      '1024px and up: four cards in a row.',
      'Below 1024px: two cards per row, then one below 768px.',
      'Times in the activity list stay on one line while the sentence beside them wraps.',
    ],
  },
  {
    slug: 'data-table',
    name: 'Data Table',
    description: 'An orders table with an export action, a filter toolbar and pagination, shown as one card per order on a phone.',
    category: 'Data',
    seoTitle: 'Data Table Block for React + Tailwind CSS | VaneUI',
    components: ['Table', 'Badge', 'Input', 'Select', 'Card', 'Button', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Text'],
    adapts: [
      '768px and up: the full table, with the search and two filters in one row.',
      'Below 768px: the filters stack at full width and each order becomes a card with its status and total.',
      'The page count and the buttons wrap onto two lines when the row runs out of space.',
    ],
  },
  {
    slug: 'activity-feed',
    name: 'Activity Feed',
    description: 'Who did what and when, grouped by day, with a project filter and quoted comments.',
    category: 'Data',
    seoTitle: 'Activity Feed Block for React + Tailwind CSS | VaneUI',
    components: ['Avatar', 'Link', 'Select', 'Card', 'Section', 'Container', 'PageTitle', 'Row', 'Col', 'Text'],
    adapts: [
      'Every width: one column, at most 672px wide.',
      'Long sentences wrap beside the avatar, and the time stays at the end of the first line.',
      'Each day is a heading over an ordered list, and each time is a time element.',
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
