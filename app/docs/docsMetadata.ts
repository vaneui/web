import { ComponentKey } from "@vaneui/ui";

export interface DocPageMeta {
  slug: string;
  name: string;
  description: string;
  /**
   * The `<title>` and Open Graph title of a guide page. Component pages (with a
   * componentKey) get "<name> Component for React + Tailwind CSS | VaneUI"; a guide
   * without one falls back to "<name> | VaneUI".
   */
  seoTitle?: string;
  mdPath?: string;
  /**
   * Markdown sourced from an installed package instead of app/docs/data, given as
   * `<package>/<file>` under node_modules. Used for files the library repo owns
   * (CHANGELOG.md), so the docs site renders them without keeping a second copy.
   * A leading H1 is stripped: DocsPageContent renders the page title itself.
   */
  packageMdPath?: string;
  componentKey?: ComponentKey;
  /** Subcomponent documented on the same page; renders a second props table. */
  secondaryComponentKey?: ComponentKey;
  /** Label for the secondary props table (defaults to the component key). */
  secondaryComponentName?: string;
}

export interface DocSectionMeta {
  name: string;
  slug: string;
  description: string;
  pages: DocPageMeta[];
}

export const docsSectionsMeta: DocSectionMeta[] = [
  {
    name: 'Getting Started',
    slug: 'getting-started',
    description: 'An overview of the library and instructions on how to install and configure it in your project.',
    pages: [
      {
        slug: 'installation',
        name: 'Installation',
        seoTitle: 'Install VaneUI in a React + Tailwind CSS v4 Project',
        description: 'Install @vaneui/ui with npm, yarn or pnpm, add its CSS through Tailwind CSS v4 or the prebuilt bundle, and wrap your React app in ThemeProvider.',
        mdPath: 'installation.md',
      },
      {
        slug: 'core-concepts',
        name: 'Core Concepts',
        seoTitle: 'Core Concepts: Boolean Props for React Components | VaneUI',
        description: "How VaneUI's boolean props API works in React: one prop per category, how props become Tailwind CSS classes and CSS variables, and where custom classes fit.",
        mdPath: 'core-concepts.md',
      },
      {
        slug: 'for-designers',
        name: 'For Designers',
        seoTitle: 'VaneUI for Designers: Tokens, Props and Design Handoff',
        description: 'Design for VaneUI without code: size, appearance, variant and shape names, design tokens in DTCG format, tools for color and a handoff review checklist.',
        mdPath: 'for-designers.md',
      },
      {
        slug: 'usage-basics',
        name: 'Usage Basics',
        seoTitle: 'Usage Basics: Props and Layout for React Components | VaneUI',
        description: 'Core VaneUI patterns in React: boolean size and appearance props, layout components, responsive visibility, typography, icons, images and overlays.',
        mdPath: 'usage-basics.md',
      },
      {
        slug: 'nextjs',
        name: 'Next.js',
        seoTitle: 'Next.js App Router Setup for VaneUI and Tailwind CSS v4',
        description: 'Set up VaneUI in a Next.js App Router project: add the Tailwind CSS v4 imports, render ThemeProvider in the root layout, and add dark mode without a flash.',
        mdPath: 'nextjs.md',
      },
      {
        slug: 'vite',
        name: 'Vite',
        seoTitle: 'Vite Setup for VaneUI, React and Tailwind CSS v4',
        description: 'Set up VaneUI in a Vite React project: the Tailwind CSS v4 plugin and CSS imports, ThemeProvider, dark mode without a flash, and links with React Router.',
        mdPath: 'vite.md',
      },
      {
        slug: 'ai-assistants',
        name: 'AI Assistants',
        seoTitle: 'Use VaneUI with AI Coding Assistants (MCP, llms.txt)',
        description: 'Connect Claude Code, Cursor or VS Code to the VaneUI MCP server, or point any AI assistant at llms.txt and Markdown docs, so it writes correct React props.',
        mdPath: 'ai-assistants.md',
      },
      {
        slug: 'markdown',
        name: 'Markdown Rendering',
        seoTitle: 'Render Markdown with React Components | @vaneui/md',
        description: 'Render Markdown as VaneUI components with @vaneui/md: Md in server and client components, vaneui fences, a style per element, and untrusted content.',
        mdPath: 'markdown.md',
      },
    ]
  },
  {
    name: 'Foundations',
    slug: 'foundations',
    description: 'The design rules behind VaneUI components: principles, color, typography, spacing, shape, icons, elevation, motion, accessibility, UI text and design tokens.',
    pages: [
      {
        slug: 'principles',
        name: 'Design Principles',
        seoTitle: 'UI Design Principles for React Apps | VaneUI',
        description: 'Seven UI design principles VaneUI follows and your screens should too: one focal point, hierarchy by weight, color for meaning, size props and flat surfaces.',
        mdPath: 'principles.md',
      },
      {
        slug: 'color',
        name: 'Color',
        seoTitle: 'UI Color System: Status, Accent and Brand Colors | VaneUI',
        description: 'Color in VaneUI: what each of the eight appearances means, outline, filled and ghost variants, status with a word, one accent, dark mode and brand colors.',
        mdPath: 'color.md',
      },
      {
        slug: 'chart-colors',
        name: 'Chart Colors',
        seoTitle: 'Chart Color Palette for React Dashboards | VaneUI',
        description: 'Chart colors in @vaneui/charts: eight series colors for light and dark, status colors, highlight, monochrome steps, seed colors and Do and Don\'t examples.',
        mdPath: 'chart-colors.md',
      },
      {
        slug: 'typography',
        name: 'Typography',
        seoTitle: 'UI Typography: Type Scale, Weights and Hierarchy | VaneUI',
        description: 'Typography in VaneUI: the type scale, hierarchy by weight and color, secondary text, heading order, panel scale in cards, line length and numbers in columns.',
        mdPath: 'typography.md',
      },
      {
        slug: 'spacing-and-layout',
        name: 'Spacing and Layout',
        seoTitle: 'Spacing Scale and Layout Rules for React UI | VaneUI',
        description: 'The VaneUI spacing scale: size props that set padding and gap together, one inset per surface, grouping without nested cards, target size and phone layouts.',
        mdPath: 'spacing-and-layout.md',
      },
      {
        slug: 'shape',
        name: 'Shape',
        seoTitle: 'Border Radius and Corner Shapes: Squircle, Pill | VaneUI',
        description: 'Border radius in VaneUI: squircle by default, pill for status and people, sharp for page structure, radius that scales with size, and nested corners.',
        mdPath: 'shape.md',
      },
      {
        slug: 'icons',
        name: 'Icons',
        seoTitle: 'SVG Icons in React UI: Sizes, Color and Labels | VaneUI',
        description: 'Use any SVG icon set with VaneUI: icon sizes in controls and the Icon component, text color, one stroke style, accessible names and right-to-left arrows.',
        mdPath: 'icons.md',
      },
      {
        slug: 'elevation',
        name: 'Elevation',
        seoTitle: 'Box Shadow, Elevation and Z-Index in React UI | VaneUI',
        description: 'Elevation in VaneUI: four layers from page to dialog, flat content in the page, box shadows only for what floats and lighter surfaces in dark mode.',
        mdPath: 'elevation.md',
      },
      {
        slug: 'motion',
        name: 'Motion',
        seoTitle: 'Reduced Motion and Transitions in React UI | VaneUI',
        description: 'Motion in VaneUI: one 200ms ease-out transition, what animates and why, reduced motion, scroll effects and the rules for adding your own animation.',
        mdPath: 'motion.md',
      },
      {
        slug: 'accessibility',
        name: 'Accessibility',
        seoTitle: 'Accessibility Checklist for React UI: WCAG 2.2 AA | VaneUI',
        description: 'Accessibility in VaneUI: what components handle (focus, contrast, keyboard, reduced motion) and the checklist of names and labels each screen still needs.',
        mdPath: 'accessibility.md',
      },
      {
        slug: 'interaction-states',
        name: 'Interaction States',
        seoTitle: 'Hover, Focus, Disabled and Invalid States | VaneUI',
        description: 'How VaneUI controls look at rest, hovered, pressed, focused, selected, disabled, read-only, invalid and loading, with a live picture of each state.',
        mdPath: 'interaction-states.md',
      },
      {
        slug: 'writing-ui-text',
        name: 'Writing UI Text',
        seoTitle: 'UX Writing for Buttons, Labels and Error Messages | VaneUI',
        description: 'UX writing rules for interface text built with VaneUI: sentence case, verbs on buttons, labels and help text, error messages, empty states and links.',
        mdPath: 'writing-ui-text.md',
      },
      {
        slug: 'design-tokens',
        name: 'Design Tokens',
        seoTitle: 'Design Tokens and CSS Variables for React UI | VaneUI',
        description: 'The VaneUI design tokens in code: CSS variables for color, type, spacing, shape, elevation and motion, how to read them in your own CSS and how to change them.',
        mdPath: 'design-tokens.md',
      },
      {
        slug: 'all-tokens',
        name: 'All Tokens',
        seoTitle: 'All Design Tokens: Searchable CSS Variable List | VaneUI',
        description: 'Every VaneUI design token in one list: search by name or value, filter by group and copy the CSS variable for color, type, spacing, shadow and motion.',
        mdPath: 'all-tokens.md',
      },
    ]
  },
  {
    name: 'Basic Components',
    slug: 'basic-components',
    description: 'A collection of fundamental and interactive components for building user interfaces.',
    pages: [
      {
        slug: 'button',
        name: 'Button',
        description: 'Button triggers an action or event when clicked. It can contain text, an icon, or both, and is a primary way for users to interact with the app.',
        componentKey: "button",
      },
      {
        slug: 'icon-button',
        name: 'IconButton',
        description: 'A square icon-only button with customizable appearance, size, and shape. Supports loading state and renders as anchor when href is provided.',
        componentKey: "iconButton",
      },
      {
        slug: 'navlink',
        name: 'NavLink',
        description: 'A navigation link for sidebars, nav menus and tab bars. Supports active state, icons, start and bottom indicator lines, and renders as anchor or button.',
        componentKey: "navLink",
      },
      {
        slug: 'badge',
        name: 'Badge',
        description: 'Badge highlights information such as notifications or counts in a non-intrusive way. Often paired with other elements like icons or navigation links.',
        componentKey: "badge",
      },
      {
        slug: 'chip',
        name: 'Chip',
        description: 'Compact token for tags, attributes, or other discrete entities inline with text. Defaults to secondary appearance, outline variant, and squircle shape.',
        componentKey: "chip",
      },
      {
        slug: 'code',
        name: 'Code',
        description: 'Renders inline code snippets in a themed monospace surface. Use for commands, file paths, or technical terms in prose; renders as an anchor when given href.',
        componentKey: "code",
      },
      {
        slug: 'kbd',
        name: 'Kbd',
        description: 'A flat gray key in the UI font for keyboard keys and shortcuts. The border prop adds an edge, and fontMono the monospace font.',
        componentKey: "kbd",
      },
      {
        slug: 'mark',
        name: 'Mark',
        description: 'Highlights text with a background color for emphasis. Defaults to warning (amber) appearance for a natural highlighter effect.',
        componentKey: "mark",
      },
      {
        slug: 'icon',
        name: 'Icon',
        description: 'A lightweight SVG wrapper that provides consistent sizing, color inheritance, and themed appearances for icons.',
        componentKey: "icon",
      },
      {
        slug: 'alert',
        name: 'Alert',
        description: 'Alert is a live region for messages that follow a user action. It announces itself when it appears, assertively by default or politely on request.',
        componentKey: "alert",
      },
      {
        slug: 'spinner',
        name: 'Spinner',
        description: 'Spinner indicates that something is in progress. The ring is sized in em, so it scales with the size prop and lines up with text.',
        componentKey: "spinner",
      },
      {
        slug: 'progress',
        name: 'Progress',
        description: 'Progress is a role="progressbar" bar for a task such as an upload or a setup step: a fill that grows with value, or a sliding fill when the length is unknown.',
        componentKey: "progress",
      },
      {
        slug: 'avatar',
        name: 'Avatar',
        description: 'Avatar is a picture of a person or a team: an image, the initials of the name when there is none, or a person icon. AvatarGroup overlaps several in one row.',
        componentKey: "avatar",
      },
      {
        slug: 'breadcrumb',
        name: 'Breadcrumb',
        description: 'Breadcrumb shows where a page sits in the site: a labelled nav with an ordered list of links that ends at the current page, marked with aria-current.',
        componentKey: "breadcrumb",
      },
      {
        slug: 'skeleton',
        name: 'Skeleton',
        description: 'The skeleton prop shows any component as a loading placeholder in its own layout, and on a container everything inside. Skeleton is a box for custom areas.',
        componentKey: "skeleton",
      },
    ]
  },
  {
    name: 'Form Components',
    slug: 'form-components',
    description: 'Controls for capturing user input, and the label that ties them to their text.',
    pages: [
      {
        slug: 'forms',
        name: 'Forms',
        seoTitle: 'Forms in React: Validation, Values and Submit | VaneUI',
        description: 'Build a React form with VaneUI: Field and native validation, controlled and uncontrolled inputs, error messages, control values, submit, reset and button types.',
        mdPath: 'forms.md',
      },
      {
        slug: 'input',
        name: 'Input',
        description: 'Input lets users enter text, numbers, and other data. A form element with support for various types, validation states, and styling options.',
        componentKey: "input",
      },
      {
        slug: 'checkbox',
        name: 'Checkbox',
        description: 'Allows users to select one or more options from a set. Checkboxes are ideal for binary choices and multiple selections within forms.',
        componentKey: "checkbox",
      },
      {
        slug: 'label',
        name: 'Label',
        description: 'Label associates text with a form control. Wrap an Input or Checkbox to make the label clickable, or use htmlFor when the control sits outside.',
        componentKey: "label",
      },
      {
        slug: 'field',
        name: 'Field',
        description: 'Field wires a control to its label, help text and error message. It owns the id, points the label at the control, and links both messages with aria-describedby.',
        componentKey: "field",
      },
      {
        slug: 'textarea',
        name: 'Textarea',
        description: 'Textarea captures multi-line input. It shares the Input size ramp and appearance props, resizes vertically, and never collapses below three lines.',
        componentKey: "textarea",
      },
      {
        slug: 'select',
        name: 'Select',
        description: 'Select presents a list of options using the native dropdown, so it stays keyboard and screen-reader correct and behaves as expected on mobile.',
        componentKey: "select",
      },
      {
        slug: 'radio',
        name: 'Radio',
        description: 'Radio selects exactly one option from a set. RadioGroup shares a name across its options and exposes them as a single labelled group.',
        componentKey: "radio",
      },
      {
        slug: 'segmented-control',
        name: 'SegmentedControl',
        description: 'SegmentedControl picks one option out of a few short ones shown side by side, such as a status filter or a view switch. Each segment is a native radio.',
        componentKey: "segmentedControl",
      },
      {
        slug: 'switch',
        name: 'Switch',
        description: 'Switch toggles a setting that takes effect immediately. Use Checkbox instead when the value is submitted with a form.',
        componentKey: "switch",
      },
    ]
  },
  {
    name: 'Typography Components',
    slug: 'typography-components',
    description: 'A suite of components for rendering text and establishing a clear typographic hierarchy.',
    pages: [
      {
        slug: 'text',
        name: 'Text',
        description: 'The primary component for rendering all text content. It provides props to control typographic properties like size, weight, color, and alignment.',
        componentKey: "text",
      },
      {
        slug: 'page-title',
        name: 'PageTitle',
        description: 'A specialized component for the primary heading of a page. It ensures consistent styling for top-level titles across your application.',
        componentKey: "pageTitle",
      },
      {
        slug: 'section-title',
        name: 'SectionTitle',
        description: 'A component for rendering headings of major sections within a page. It helps to create a clear and accessible document structure.',
        componentKey: "sectionTitle",
      },
      {
        slug: 'title',
        name: 'Title',
        description: 'An h3 heading for cards, dialogs and subsections, one level below SectionTitle, with size, color and weight props.',
        componentKey: "title",
      },
      {
        slug: 'link',
        name: 'Link',
        description: 'Renders an accessible and themeable anchor link for navigation. Use this to direct users to other pages or external websites.',
        componentKey: "link",
      },
      {
        slug: 'list',
        name: 'List',
        description: 'A container for displaying a series of related items in an ordered or unordered fashion. Documents both List and its ListItem entries.',
        componentKey: "list",
        secondaryComponentKey: "listItem",
        secondaryComponentName: "ListItem",
      },
      {
        slug: 'blockquote',
        name: 'Blockquote',
        description: 'Displays quoted content with an accent border on the start side. Inherits appearance from the parent by default, so it blends into themed containers.',
        componentKey: "blockquote",
      },
    ]
  },
  {
    name: 'Layout Components',
    slug: 'layout-components',
    description: 'A set of components designed to help structure and organize your page content.',
    pages: [
      {
        slug: 'container',
        name: 'Container',
        description: 'Manages the main content area by centering it and applying a max-width. It ensures a consistent and readable layout across different screen sizes.',
        componentKey: "container",
      },
      {
        slug: 'section',
        name: 'Section',
        description: 'Groups related content and owns the outer padding and background of a page band. Renders as a plain wrapper by default; pass as="section" for a landmark.',
        componentKey: "section",
      },
      {
        slug: 'row',
        name: 'Row',
        description: 'A flex row that places its children side by side, centered vertically with a gap, for toolbars, button groups and side-by-side columns.',
        componentKey: "row",
      },
      {
        slug: 'col',
        name: 'Col',
        description: 'A vertical flex column with a gap and no padding, for content inside a Row, Card or Section. See when to use Stack.',
        componentKey: "col",
      },
      {
        slug: 'stack',
        name: 'Stack',
        description: 'A padded, wrapping column or row with even gaps, set by boolean props. See when to use Col, Row or Card instead.',
        componentKey: "stack",
      },
      {
        slug: 'card',
        name: 'Card',
        description: 'Card is a container that groups related content with consistent styling. It can contain text, images, and other components.',
        componentKey: "card",
      },
      {
        slug: 'accordion',
        name: 'Accordion',
        description: 'Accordion shows titled rows that expand to reveal their content. Each item is a native details element, with one open at a time or several with multiple.',
        componentKey: "accordion",
      },
      {
        slug: 'grid',
        name: 'Grid',
        description: 'Grid2 through Grid6 render two to six equal-width columns that reduce on smaller screens. They share one API and differ only in column count.',
        componentKey: "grid3",
      },
      {
        slug: 'divider',
        name: 'Divider',
        description: 'Renders a thin line to separate content and create a clear visual hierarchy. Dividers can be used to group related items in lists and layouts.',
        componentKey: "divider",
      },
      {
        slug: 'img',
        name: 'Img',
        description: 'Displays images with VaneUI styling support including sizes, shapes, borders, shadows, and object-fit options.',
        componentKey: "img",
      },
      {
        slug: 'table',
        name: 'Table',
        description: 'Table renders semantic table markup with Thead, Tbody, Tfoot, Tr, Th, Td and Caption. The size prop reaches every cell, and a row or cell can override it.',
        componentKey: "table",
      },
    ]
  },
  {
    name: 'Overlay Components',
    slug: 'overlay-components',
    description: 'Components for overlays, dialogs, and floating elements that appear above the page content.',
    pages: [
      {
        slug: 'overlay',
        name: 'Overlay',
        description: 'A fullscreen backdrop overlay for creating modal backgrounds, loading screens, and lightbox effects. Renders via portal with click-to-close and optional blur.',
        componentKey: "overlay",
      },
      {
        slug: 'modal',
        name: 'Modal',
        description: 'Modal is an accessible dialog with focus trapping, scroll lock and keyboard navigation, rendered in a portal with role="dialog" and aria-modal="true".',
        componentKey: "modal",
      },
      {
        slug: 'popup',
        name: 'Popup',
        description: 'A floating element anchored to a trigger element using CSS Anchor Positioning. Supports 12 placement options, width matching, and click-outside dismissal.',
        componentKey: "popup",
      },
      {
        slug: 'menu',
        name: 'Menu',
        description: 'A dropdown menu triggered by a button with full keyboard navigation. Contains MenuItem, Divider, and MenuLabel subcomponents.',
        componentKey: "menu",
      },
      {
        slug: 'tooltip',
        name: 'Tooltip',
        description: 'A short ink label that describes its trigger on hover and keyboard focus. Comes in sizes xs to xl and takes Popup props directly.',
        componentKey: "tooltip",
      },
    ]
  },
  {
    name: 'Patterns',
    slug: 'patterns',
    description: 'What to show when a screen has nothing yet, is still loading or has failed, and which components to use.',
    pages: [
      {
        slug: 'empty-states',
        name: 'Empty States',
        seoTitle: 'Empty State Patterns for React Apps | VaneUI',
        description: 'Empty states in VaneUI: first use, a search with no results and nothing left to do, with code, rules for the words and finished blocks.',
        mdPath: 'empty-states.md',
      },
      {
        slug: 'loading',
        name: 'Loading',
        seoTitle: 'Loading States: Skeleton, Spinner and Progress | VaneUI',
        description: 'Choose a loading state in VaneUI: the skeleton prop, a loading Button, Spinner or Progress, with code and rules for long waits.',
        mdPath: 'loading.md',
      },
      {
        slug: 'errors',
        name: 'Errors',
        seoTitle: 'Error Message Patterns for React Forms and Pages | VaneUI',
        description: 'Show errors in VaneUI: a Field error, an Alert for a failed action, a part of a page that did not load and a whole error page.',
        mdPath: 'errors.md',
      },
    ]
  },
  {
    name: 'Customization',
    slug: 'customization',
    description: 'Learn how to customize and theme VaneUI components to match your design requirements.',
    pages: [
      {
        slug: 'theming-overview',
        name: 'How Theming Works',
        seoTitle: 'How Theming Works in React + Tailwind CSS | VaneUI',
        description: 'How VaneUI theming works: ComponentTheme classes, class mappers, ThemeProvider props and data attributes that style every React component via Tailwind CSS.',
        mdPath: 'theming-overview.md',
      },
      {
        slug: 'using-theme-provider',
        name: 'Using ThemeProvider',
        seoTitle: 'Using ThemeProvider to Style a React App | VaneUI',
        description: "Wrap a React app in VaneUI's ThemeProvider to set default props for every component, add Tailwind CSS classes per prop, override the theme, or nest themes.",
        mdPath: 'using-theme-provider.md',
      },
      {
        slug: 'theme-and-override',
        name: 'Override a Theme',
        seoTitle: 'ThemeProvider theme and themeOverride Props | VaneUI',
        description: 'Customize themes using ThemeProvider\'s theme and themeOverride properties (applied to providers, not components).',
        mdPath: 'theme-and-override.md',
      },
      {
        slug: 'theme-defaults',
        name: 'Set Default Props',
        seoTitle: 'Set Default Props App-Wide with themeDefaults | VaneUI',
        description: 'Set app-wide default props with ThemeProvider themeDefaults, such as a filled VaneUI Button everywhere, and see how defaults merge with component props.',
        mdPath: 'theme-defaults.md',
      },
      {
        slug: 'extra-classes',
        name: 'Add Classes per Prop',
        seoTitle: 'Add Tailwind CSS Classes per Prop with extraClasses | VaneUI',
        description: 'Attach your own Tailwind CSS classes to VaneUI components when a boolean prop is active, with ThemeProvider extraClasses: hover effects, animations, sizes.',
        mdPath: 'extra-classes.md',
      },
      {
        slug: 'css-variables',
        name: 'CSS Variables',
        seoTitle: 'Customize Colors and Sizing with CSS Variables | VaneUI',
        description: 'Change VaneUI colors and sizing with CSS custom properties: the three-tier variable system, color groups, and global or scoped overrides, no component edits.',
        mdPath: 'css-variables.md',
      },
      {
        slug: 'dark-mode',
        name: 'Dark Mode',
        seoTitle: 'Dark Mode for React + Tailwind CSS Components | VaneUI',
        description: 'Use data-theme="dark" on html or a wrapper for dark mode, data-theme="light" for light regions, and light-dark() for colors in both schemes.',
        mdPath: 'dark-mode.md',
      },
      {
        slug: 'customizing-styles',
        name: 'Customizing Styles',
        seoTitle: 'Override Component Styles with Tailwind CSS Classes | VaneUI',
        description: 'Override VaneUI React component styles with Tailwind CSS classes in className: which properties win, when a CSS variable or a prop fits better, and pitfalls.',
        mdPath: 'customizing-styles.md',
      },
      {
        slug: 'variant-inheritance',
        name: 'Variant Inheritance',
        seoTitle: 'Variant Inheritance: How Colors Cascade | VaneUI',
        description: 'Which VaneUI React components paint their own colors and which inherit them from a parent, why explicit props win, and how inheritAppearance works.',
        mdPath: 'variant-inheritance.md',
      },
    ]
  },
  {
    name: 'Guides',
    slug: 'guides',
    description: 'Technical articles on dark mode tokens, OKLCH color scales, contrast checks, Markdown rendering and responsive page sections.',
    pages: [
      {
        slug: 'light-dark-tailwind-v4',
        name: 'Dark Mode Tokens with light-dark() and Tailwind CSS v4',
        seoTitle: 'Dark Mode Tokens with CSS light-dark() and Tailwind CSS v4',
        description: 'Build dark mode tokens with CSS light-dark() and Tailwind CSS v4: how color-scheme picks a value, where VaneUI declares pairs, and how to override them.',
        mdPath: 'light-dark-tailwind-v4.md',
      },
      {
        slug: 'oklch-color-scales',
        name: 'OKLCH Color Scales for UI Themes',
        seoTitle: 'OKLCH Color Scales for UI Themes: Ramps and Roles | VaneUI',
        description: 'Build an 11-step OKLCH color scale for a UI theme: lightness targets, chroma per step, sRGB gamut limits, hex conversion and mapping steps to VaneUI roles.',
        mdPath: 'oklch-color-scales.md',
      },
      {
        slug: 'color-contrast-light-dark',
        name: 'Checking Color Contrast in Light and Dark Mode',
        seoTitle: 'Color Contrast in Light and Dark Mode: WCAG 2.2 AA | VaneUI',
        description: 'Check color contrast in light and dark mode against WCAG 2.2 AA: the luminance formula, testing light-dark() pairs, and choosing text for filled buttons.',
        mdPath: 'color-contrast-light-dark.md',
      },
      {
        slug: 'markdown-react-components',
        name: 'Render Markdown as React Components',
        seoTitle: 'Render Markdown as React Components with @vaneui/md',
        description: 'Render Markdown as React components with @vaneui/md: Server Components or the client entry, frontmatter, vaneui fences, rendererTheme and untrustedPreset.',
        mdPath: 'markdown-react-components.md',
      },
      {
        slug: 'responsive-sections',
        name: 'Responsive Page Sections Without Breakpoint Classes',
        seoTitle: 'Responsive Page Sections Without Breakpoint Classes | VaneUI',
        description: 'Build responsive page sections in React without breakpoint classes: mobileStack, tabletStack, hide and show props, responsive padding and a pricing example.',
        mdPath: 'responsive-sections.md',
      },
    ]
  },
  {
    name: 'Reference',
    slug: 'reference',
    description: 'Shared prop reference, browser support, versions and release notes.',
    pages: [
      {
        slug: 'common-props',
        name: 'Common Props',
        seoTitle: 'Common Props Shared by VaneUI React Components',
        description: 'Layout and utility props shared by most VaneUI React components, written as booleans: responsive hide, flex alignment, position, display, overflow and gap.',
      },
      {
        slug: 'tailwind-to-props',
        name: 'Tailwind CSS Classes to VaneUI Props',
        seoTitle: 'Tailwind CSS Classes to VaneUI Props: Cheat Sheet',
        description: 'Look up the VaneUI boolean prop for a Tailwind CSS class: layout, flex alignment, spacing, typography, borders, shadows, colors and responsive variants.',
        mdPath: 'tailwind-to-props.md',
      },
      {
        slug: 'browser-support',
        name: 'Browser Support',
        seoTitle: 'VaneUI Browser Support: Versions by Feature',
        description: 'Which browsers VaneUI works in, the browser version each newer CSS feature needs, and what other browsers show instead.',
        mdPath: 'browser-support.md',
      },
      {
        slug: 'versions-and-upgrades',
        name: 'Versions and Upgrades',
        seoTitle: '@vaneui/ui Versions, Upgrades and Deprecated Props',
        description: 'What a patch, minor and major release of @vaneui/ui changes, how long a renamed prop keeps its old name and how to update safely.',
        mdPath: 'versions-and-upgrades.md',
      },
      {
        slug: 'roadmap',
        name: 'Roadmap',
        seoTitle: '@vaneui/ui Roadmap: Planned React Components | VaneUI',
        description: 'The @vaneui/ui roadmap: planned Tabs, Drawer, Toast, Pagination, Combobox and Date picker components, what shipped recently and how to request a component.',
        mdPath: 'roadmap.md',
      },
      {
        slug: 'changelog',
        name: 'Changelog',
        seoTitle: '@vaneui/ui Changelog: Release Notes by Version | VaneUI',
        description: 'Release notes for every @vaneui/ui version: added props and components, changes and fixes in the VaneUI React and Tailwind CSS library, newest first.',
        packageMdPath: '@vaneui/ui/CHANGELOG.md',
      },
    ]
  },
];
