// Which docs pages open with a blueprint drawing, and which sizes of the component are marked. A page's
// slug is its key. A new page needs an entry here, its component in _drawings/<slug>.tsx, and a line in
// registry.tsx, which loads that module on its own page only: imported here, every docs page would
// download the components of all drawings.
import type { Mark } from './marks';

export interface BlueprintPage {
  /** One to six sizes, the important ones first: a side without room for all leaves out the last */
  marks: Mark[];
  /** Selector of the parts drawn with their outline */
  edges?: string;
  /** Width of the component in rem, on a wide and on a narrow drawing; as wide as its content if not given.
   *  This, or the text in the component, makes it a whole number of squares wide on a laptop and a phone */
  width?: [wide: number, narrow: number];
  /** Height of the drawing in rem, on a wide and on a phone's screen, for a component taller than a control */
  height?: [wide: number, phone: number];
  /** Size of the text around the component in rem, for one that takes its own size from it; the page's if not given */
  text?: number;
}

const HEIGHT = { word: 'Height', measure: 'height', side: 'left' } as const;
const CORNER = { word: 'Corner', measure: 'radius', side: 'top' } as const;
const PADDING = { word: 'Padding', measure: 'padding-right', side: 'bottom' } as const;
const GAP = { word: 'Gap', measure: 'gap', side: 'top' } as const;
const TEXT = { word: 'Text', measure: 'font-size', side: 'bottom' } as const;
const LINE = { word: 'Line height', short: 'Line', measure: 'line-height', side: 'right' } as const;

const pages = {
  /* ---------- basic ---------- */
  button: {
    width: [5, 5],
    edges: '.vane-button',
    marks: [
      { ...HEIGHT, of: '.vane-button' },
      { ...PADDING, of: '.vane-button' },
      { ...CORNER, of: '.vane-button' },
      { ...GAP, of: '.vane-button svg', to: '.vane-text-run' },
      { ...LINE, of: '.vane-text-run' },
      { ...TEXT, of: '.vane-text-run', along: 0.3 },
    ],
  },
  'icon-button': {
    edges: '.vane-icon-button',
    marks: [
      { ...HEIGHT, of: '.vane-icon-button' },
      { word: 'Width', measure: 'width', of: '.vane-icon-button', side: 'bottom' },
      { ...CORNER, of: '.vane-icon-button' },
      { word: 'Icon', measure: 'height', of: 'svg', side: 'right' },
    ],
  },
  navlink: {
    width: [9, 8],
    edges: '.vane-nav-link',
    marks: [
      { ...HEIGHT, of: '.vane-nav-link' },
      { ...PADDING, of: '.vane-nav-link' },
      { ...CORNER, of: '.vane-nav-link' },
      { ...GAP, of: 'svg', to: '.vane-nav-link-label' },
      { word: 'Icon', measure: 'width', of: 'svg', side: 'bottom' },
      { ...TEXT, of: '.vane-nav-link-label' },
    ],
  },
  badge: {
    width: [2.75, 2.75],
    edges: '.vane-badge',
    marks: [
      { ...HEIGHT, of: '.vane-badge' },
      { ...PADDING, of: '.vane-badge' },
      { ...TEXT, of: '.vane-text-run', side: 'top' },
      { ...LINE, of: '.vane-text-run' },
    ],
  },
  chip: {
    width: [4, 4],
    edges: '.vane-chip',
    marks: [
      { ...HEIGHT, of: '.vane-chip' },
      { ...PADDING, of: '.vane-chip' },
      { ...TEXT, of: '.vane-text-run', along: 0.3 },
      { ...LINE, of: '.vane-text-run' },
    ],
  },
  code: {
    edges: '.vane-code',
    marks: [
      { ...HEIGHT, of: '.vane-code' },
      { ...TEXT, of: '.vane-code', along: 0.4 },
    ],
  },
  // In the 14px text its page describes; its padding, corner and height are no whole numbers there
  kbd: {
    text: 0.875,
    edges: '.vane-kbd',
    marks: [
      { ...TEXT, of: '.vane-kbd' },
      { ...LINE, of: '.vane-kbd' },
    ],
  },
  icon: {
    marks: [
      { ...HEIGHT, of: '.vane-icon' },
      { word: 'Width', measure: 'width', of: '.vane-icon', side: 'bottom' },
    ],
  },
  alert: {
    width: [15, 15],
    edges: '.vane-alert',
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-alert', side: 'bottom', around: true },
      { ...CORNER, corner: 'top-right', of: '.vane-alert' },
      { ...GAP, of: '.vane-alert svg', to: '.vane-col' },
      { word: 'Icon', measure: 'width', of: '.vane-alert svg', side: 'top' },
      { ...TEXT, of: '.vane-text', side: 'right' },
      { ...LINE, of: '.vane-text + .vane-text' },
    ],
  },
  spinner: {
    marks: [
      { ...HEIGHT, of: '.vane-spinner' },
      { word: 'Width', measure: 'width', of: '.vane-spinner', side: 'bottom' },
    ],
  },
  progress: {
    width: [5, 5],
    edges: '.vane-progress',
    marks: [
      { ...HEIGHT, of: '.vane-progress' },
      { ...CORNER, corner: 'top-right', of: '.vane-progress' },
    ],
  },
  avatar: {
    edges: '.vane-avatar',
    marks: [
      { ...HEIGHT, of: '.vane-avatar' },
      { word: 'Width', measure: 'width', of: '.vane-avatar', side: 'bottom' },
      { ...TEXT, of: '.vane-avatar', side: 'right' },
    ],
  },
  breadcrumb: {
    width: [11, 11.25],
    marks: [
      { word: 'Gap', measure: 'gap', of: 'li + li .vane-breadcrumb-separator', to: 'li + li .vane-breadcrumb-item', side: 'top' },
      { word: 'Icon', measure: 'width', of: '.vane-breadcrumb-chevron', side: 'bottom' },
      { ...TEXT, of: '[aria-current=page]' },
      { ...LINE, of: '[aria-current=page]' },
    ],
  },
  // In the sentence it marks: it takes the size of the text around it and pads nothing
  mark: {
    width: [12, 12],
    marks: [
      { ...TEXT, of: '.vane-mark' },
      { ...LINE, of: '.vane-text' },
    ],
  },
  skeleton: {
    width: [15, 12],
    edges: '.vane-skeleton',
    marks: [
      { ...HEIGHT, of: '.vane-skeleton' },
      { ...CORNER, of: '.vane-skeleton' },
    ],
  },

  /* ---------- form ---------- */
  input: {
    width: [11, 11],
    edges: '.vane-input',
    marks: [
      { ...HEIGHT, of: '.vane-input' },
      { word: 'Icon', measure: 'width', of: 'svg', side: 'bottom' },
      { ...CORNER, corner: 'top-right', of: '.vane-input' },
      { ...TEXT, of: '.vane-input' },
      { ...LINE, of: '.vane-input' },
    ],
  },
  checkbox: {
    edges: '.vane-checkbox',
    marks: [
      { ...HEIGHT, of: '.vane-checkbox' },
      { ...CORNER, of: '.vane-checkbox' },
      { word: 'Gap', measure: 'gap', of: '.vane-label > :first-child', to: '.vane-label-text', side: 'top' },
      { ...TEXT, of: '.vane-label-text' },
      { ...LINE, of: '.vane-label-text' },
    ],
  },
  label: {
    width: [11, 12],
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-label-text', to: '.vane-input', side: 'left' },
      { ...TEXT, of: '.vane-label-text', side: 'top' },
      { ...LINE, of: '.vane-label-text' },
    ],
  },
  field: {
    width: [11, 11],
    height: [22.5, 16.25],
    edges: '.vane-input',
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-label', to: '.vane-input', side: 'left' },
      { ...HEIGHT, of: '.vane-input' },
      { ...TEXT, of: '.vane-label', side: 'top' },
      { ...CORNER, corner: 'top-right', of: '.vane-input', side: 'right' },
    ],
  },
  textarea: {
    width: [12.5, 11.25],
    edges: '.vane-textarea',
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-textarea', side: 'bottom' },
      { ...CORNER, corner: 'top-right', of: '.vane-textarea' },
      { ...TEXT, of: '.vane-textarea', side: 'top' },
      { ...LINE, of: '.vane-textarea' },
    ],
  },
  select: {
    width: [9, 9],
    edges: '.vane-select',
    marks: [
      { ...HEIGHT, of: '.vane-select' },
      { word: 'Padding', measure: 'padding-left', of: '.vane-select', side: 'bottom' },
      { ...CORNER, corner: 'top-right', of: '.vane-select' },
      { word: 'Icon', measure: 'height', of: '.vane-select-chevron svg', side: 'right' },
      { ...TEXT, of: '.vane-select' },
    ],
  },
  radio: {
    edges: '.vane-radio',
    marks: [
      { ...HEIGHT, of: '.vane-radio' },
      { word: 'Gap', measure: 'gap', of: '.vane-label > :first-child', to: '.vane-label-text', side: 'top' },
      { ...TEXT, of: '.vane-label-text' },
      { ...LINE, of: '.vane-label-text' },
    ],
  },
  'segmented-control': {
    width: [8, 8],
    edges: '.vane-segmented-control',
    marks: [
      { ...HEIGHT, of: '.vane-segmented-control' },
      { word: 'Segment', measure: 'height', of: '.vane-segmented-control-item', side: 'right' },
      { ...CORNER, of: '.vane-segmented-control' },
      { word: 'Padding', measure: 'padding-right', of: '.vane-segmented-control-item + .vane-segmented-control-item', side: 'bottom' },
      { ...TEXT, of: '.vane-text-run' },
    ],
  },
  switch: {
    edges: '.vane-switch',
    marks: [
      { ...HEIGHT, of: '.vane-switch' },
      { word: 'Width', measure: 'width', of: '.vane-switch', side: 'bottom' },
      { word: 'Gap', measure: 'gap', of: '.vane-label > :first-child', to: '.vane-label-text', side: 'top' },
      { ...TEXT, of: '.vane-label-text' },
      { ...LINE, of: '.vane-label-text' },
    ],
  },

  /* ---------- typography ---------- */
  text: {
    width: [15, 15],
    marks: [
      { ...LINE, of: '.vane-text' },
      { ...TEXT, of: '.vane-text', side: 'top' },
    ],
  },
  'page-title': {
    marks: [
      { ...LINE, of: '.vane-page-title' },
      { ...TEXT, of: '.vane-page-title' },
    ],
  },
  'section-title': {
    marks: [
      { ...LINE, of: '.vane-section-title' },
      { ...TEXT, of: '.vane-section-title' },
    ],
  },
  title: {
    marks: [
      { ...LINE, of: '.vane-title' },
      { ...TEXT, of: '.vane-title' },
    ],
  },
  list: {
    width: [9, 9],
    height: [21.25, 16.25],
    marks: [
      { word: 'Indent', measure: 'padding-left', of: '.vane-list', side: 'bottom' },
      { ...TEXT, of: '.vane-list-item', side: 'top' },
      { ...LINE, of: '.vane-list-item' },
      { word: 'Gap', measure: 'gap', of: '.vane-list-item', to: '.vane-list-item + .vane-list-item', side: 'left' },
    ],
  },
  blockquote: {
    width: [13.5, 12],
    marks: [
      { word: 'Bar', measure: 'border-left-width', of: '.vane-blockquote', side: 'top' },
      { word: 'Padding', measure: 'padding-left', of: '.vane-blockquote', side: 'bottom' },
      { ...TEXT, of: '.vane-blockquote', side: 'top' },
      { ...LINE, of: '.vane-blockquote' },
    ],
  },
  // In the sentence it links from: it takes the size of the text around it
  link: {
    width: [15, 15],
    marks: [
      { ...TEXT, of: '.vane-link' },
      { ...LINE, of: '.vane-text' },
    ],
  },

  /* ---------- layout ---------- */
  card: {
    width: [16.5, 13],
    height: [26.25, 18.75],
    edges: '.vane-card',
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-card', side: 'bottom', around: true },
      { ...CORNER, of: '.vane-card' },
      { word: 'Gap', measure: 'gap', of: '.vane-text', to: '.vane-row', side: 'left' },
      { word: 'Title', measure: 'font-size', of: '.vane-title', side: 'right' },
      { ...TEXT, of: '.vane-text', side: 'right' },
    ],
  },
  row: {
    width: [12.5, 13],
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-button', to: '.vane-button + .vane-button', side: 'top' },
    ],
  },
  col: {
    width: [3, 3],
    height: [21.25, 17.5],
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-text', to: '.vane-text + .vane-text', side: 'left' },
      { ...LINE, of: '.vane-text' },
    ],
  },
  stack: {
    width: [6.5, 6.5],
    height: [22.5, 18.75],
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-stack', side: 'bottom', around: true },
      { word: 'Gap', measure: 'gap', of: '.vane-button', to: '.vane-button + .vane-button', side: 'left' },
    ],
  },
  accordion: {
    width: [18, 14],
    height: [25, 17.5],
    edges: '.vane-accordion',
    marks: [
      { word: 'Row', measure: 'height', of: '.vane-accordion-item + .vane-accordion-item .vane-accordion-summary', side: 'left' },
      { word: 'Padding', measure: 'padding-left', of: '.vane-accordion-summary', side: 'bottom' },
      { ...CORNER, corner: 'top-right', of: '.vane-accordion' },
      { word: 'Icon', measure: 'height', of: '.vane-accordion-chevron svg', side: 'right' },
      { ...TEXT, of: '.vane-accordion-title', side: 'top' },
    ],
  },
  grid: {
    width: [20, 15.5],
    edges: '.vane-card',
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-card', to: '.vane-card + .vane-card', side: 'top' },
    ],
  },
  img: {
    height: [23.75, 18.75],
    edges: '.vane-img',
    marks: [
      { ...CORNER, of: '.vane-img' },
    ],
  },
  table: {
    width: [16.5, 13.5],
    height: [21.25, 16.25],
    marks: [
      { word: 'Padding', measure: 'padding-left', of: 'tbody td', side: 'bottom' },
      { ...TEXT, of: 'th + th', side: 'top' },
      { ...LINE, of: 'td:last-child' },
    ],
  },
  container: {
    width: [12, 12],
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-text', to: '.vane-text + .vane-text', side: 'left' },
    ],
  },
  section: {
    width: [15, 13],
    height: [30, 22.5],
    edges: '.vane-section',
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-section', side: 'bottom' },
      { word: 'Gap', measure: 'gap', of: '.vane-title', to: '.vane-text', side: 'left' },
      { word: 'Title', measure: 'font-size', of: '.vane-title', side: 'right' },
      { ...TEXT, of: '.vane-text', side: 'right' },
    ],
  },
  // The line in a row with a word before it: as a picture on its own it is one px high
  divider: {
    width: [12, 12],
    marks: [
      { word: 'Height', measure: 'height', of: '.vane-divider', side: 'right' },
    ],
  },
  /* ---------- overlays, each drawn open in place ---------- */
  // It has no size of its own: it is as large as what it covers, so it is marked by what it does
  overlay: {
    width: [15, 12],
    edges: '.vane-card',
    marks: [
      { word: 'Covers', measure: 'covers', of: '.vane-overlay', to: '.vane-card' },
      { word: 'Centers', measure: 'centers', of: '.vane-overlay', to: '.vane-spinner' },
    ],
  },
  // A dialog with a title and a close button in its header, a body and a footer: the parts meet one inset apart.
  // The title is named above it, for a line to its right would run through the close button. On a phone it is
  // 148px high, which no square divides: 13.5rem is a whole number of the squares it gets there
  modal: {
    width: [18, 13.5],
    height: [26.25, 18.75],
    edges: '.vane-modal',
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-modal-body', side: 'bottom' },
      { ...CORNER, corner: 'top-right', of: '.vane-modal' },
      { word: 'Title', measure: 'font-size', of: '.vane-modal-header .vane-title', side: 'top' },
      { ...TEXT, of: '.vane-modal-body .vane-text', side: 'right' },
    ],
  },
  // Its scroll box reaches 4px into the side padding, room for a focus ring: the padding is marked above the title
  // Below 1024px it pads 10px, so on a phone it is 84px high: a square of 28px divides it, and 7 of them its width
  popup: {
    width: [12, 12.25],
    height: [23.75, 18.75],
    edges: '.vane-popup',
    marks: [
      { word: 'Padding', measure: 'padding-top', of: '.vane-popup', side: 'left', around: true },
      { ...CORNER, corner: 'top-right', of: '.vane-popup' },
      { word: 'Gap', measure: 'gap', of: '.vane-title', to: '.vane-text', side: 'left', wide: true },
      { word: 'Title', measure: 'font-size', of: '.vane-title', side: 'right', wide: true },
      { ...TEXT, of: '.vane-text', side: 'right' },
    ],
  },
  // An item stands on the squares: the frame's border and padding put the dropdown between their lines
  menu: {
    width: [9.875, 9.875],
    height: [26.25, 18.75],
    edges: '.vane-menu-item',
    marks: [
      { word: 'Row', measure: 'height', of: '.vane-menu-item', side: 'left' },
      { word: 'Padding', measure: 'padding-left', of: '.vane-menu-item', side: 'bottom' },
      { ...CORNER, corner: 'top-right', of: '.vane-popup' },
      { ...TEXT, of: '.vane-menu-item .vane-text-run', side: 'right' },
    ],
  },
  // Its scroll box reaches 4px into the side padding, room for a focus ring, so the padding is marked above the text;
  // its corner is not, for a circle in gray does not show on its dark fill
  tooltip: {
    height: [25, 17.5],
    edges: '.vane-popup',
    marks: [
      { ...HEIGHT, of: '.vane-popup' },
      { word: 'Padding', measure: 'padding-top', of: '.vane-popup', side: 'right' },
      { ...TEXT, of: '.vane-popup .vane-text-run', side: 'top' },
    ],
  },
} satisfies Record<string, BlueprintPage>;

export type DrawnPage = keyof typeof pages;
export const blueprintPages: Record<string, BlueprintPage> = pages;

/** The pages that open with the size ladder: the five Button sizes on one ruler */
export const ladderPages = new Set(['spacing-and-layout']);
