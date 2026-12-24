// Which docs pages open with a blueprint drawing, what stands in it, and which of its sizes are
// marked. A page's slug is its key; the drawing itself is StillDrawing, so a new page needs only an
// entry here. A server module on purpose: each page sends its own component and marks to the browser,
// and no other page's (lib/blueprint/__tests__/pages.test.ts holds it to that).
import React from 'react';
import { Bell, CheckCircle, Save, Search, Star, User } from 'react-feather';
import {
  Accordion, AccordionItem, Alert, Avatar, Badge, Blockquote, Breadcrumb, BreadcrumbItem, Button, Card, Checkbox, Chip,
  Code, Col, Field, Grid3, Icon, IconButton, Img, Input, Kbd, Label, List, ListItem, NavLink, Progress, Radio, Row,
  SegmentedControl, SegmentedControlItem, Select, Spinner, Stack, Switch, Table, Tbody, Td, Text, Textarea, Th, Thead, Tr,
} from '@vaneui/ui';
import { PageTitle, SectionTitle, Title } from '../docs/demoHeadings';
import type { Mark } from './marks';
import { ReportCard } from './specimens';

export interface BlueprintPage {
  /** The component as a reader would write it, at its default size */
  specimen: React.ReactNode;
  /** One to six sizes, the important ones first: a side without room for all leaves out the last */
  marks: Mark[];
  /** Selector of the parts drawn with their outline */
  edges?: string;
  /** Width of the component in px, on a wide and on a narrow drawing; as wide as its content if not given */
  width?: [wide: number, narrow: number];
  /** Height of the drawing in px, on a wide and on a phone's screen, for a component taller than a control */
  height?: [wide: number, phone: number];
}

const HEIGHT = { word: 'Height', measure: 'height', side: 'left' } as const;
const CORNER = { word: 'Corner', measure: 'radius', side: 'top' } as const;
const PADDING = { word: 'Padding', measure: 'padding-right', side: 'bottom' } as const;
const GAP = { word: 'Gap', measure: 'gap', side: 'top' } as const;
const TEXT = { word: 'Text', measure: 'font-size', side: 'bottom' } as const;
const LINE = { word: 'Line height', short: 'Line', measure: 'line-height', side: 'right' } as const;

export const blueprintPages: Record<string, BlueprintPage> = {
  /* ---------- basic ---------- */
  button: {
    specimen: <Button><Save/>Save</Button>,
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
    specimen: <IconButton aria-label="Notifications"><Bell/></IconButton>,
    edges: '.vane-icon-button',
    marks: [
      { ...HEIGHT, of: '.vane-icon-button' },
      { word: 'Width', measure: 'width', of: '.vane-icon-button', side: 'bottom' },
      { ...CORNER, of: '.vane-icon-button' },
      { word: 'Icon', measure: 'height', of: 'svg', side: 'right' },
    ],
  },
  navlink: {
    specimen: <NavLink href="#" active><User/>Profile</NavLink>,
    width: [140, 130],
    edges: '.vane-nav-link',
    marks: [
      { ...HEIGHT, of: '.vane-nav-link' },
      { ...PADDING, of: '.vane-nav-link' },
      { ...CORNER, corner: 'top-right', of: '.vane-nav-link' },
      { ...GAP, of: 'svg', to: '.vane-nav-link-label' },
      { word: 'Icon', measure: 'width', of: 'svg', side: 'bottom' },
      { ...TEXT, of: '.vane-nav-link-label' },
    ],
  },
  badge: {
    specimen: <Badge>Beta</Badge>,
    edges: '.vane-badge',
    marks: [
      { ...HEIGHT, of: '.vane-badge' },
      { ...PADDING, of: '.vane-badge' },
      { ...TEXT, of: '.vane-text-run', side: 'top' },
      { ...LINE, of: '.vane-text-run' },
    ],
  },
  chip: {
    specimen: <Chip>Design</Chip>,
    edges: '.vane-chip',
    marks: [
      { ...HEIGHT, of: '.vane-chip' },
      { ...PADDING, of: '.vane-chip' },
      { ...CORNER, of: '.vane-chip' },
      { ...TEXT, of: '.vane-text-run', along: 0.3 },
      { ...LINE, of: '.vane-text-run' },
    ],
  },
  code: {
    specimen: <Code>npm test</Code>,
    edges: '.vane-code',
    marks: [
      { ...HEIGHT, of: '.vane-code' },
      { ...PADDING, of: '.vane-code' },
      { ...CORNER, of: '.vane-code' },
      { ...TEXT, of: '.vane-code', along: 0.4 },
    ],
  },
  kbd: {
    specimen: <Kbd>Ctrl</Kbd>,
    edges: '.vane-kbd',
    marks: [
      { ...HEIGHT, of: '.vane-kbd' },
      { ...PADDING, of: '.vane-kbd' },
      { ...CORNER, of: '.vane-kbd' },
      { ...TEXT, of: '.vane-kbd', side: 'top', along: 0.75 },
    ],
  },
  icon: {
    specimen: <Icon><Star/></Icon>,
    edges: '.vane-icon',
    marks: [
      { ...HEIGHT, of: '.vane-icon' },
      { word: 'Width', measure: 'width', of: '.vane-icon', side: 'bottom' },
    ],
  },
  alert: {
    specimen: <Alert success><CheckCircle/><Col noGap><Text fontSemibold>Changes saved</Text><Text>Your team sees them now.</Text></Col></Alert>,
    width: [250, 220],
    edges: '.vane-alert',
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-alert', side: 'bottom', around: true },
      { ...CORNER, corner: 'top-right', of: '.vane-alert' },
      { ...GAP, of: '.vane-alert svg', to: '.vane-col' },
      { word: 'Icon', measure: 'height', of: '.vane-alert svg', side: 'left' },
      { ...TEXT, of: '.vane-text', side: 'right' },
      { ...LINE, of: '.vane-text + .vane-text' },
    ],
  },
  spinner: {
    specimen: <Spinner aria-label="Loading"/>,
    marks: [
      { ...HEIGHT, of: '.vane-spinner', side: 'right' },
      { word: 'Width', measure: 'width', of: '.vane-spinner', side: 'bottom' },
      { word: 'Line', measure: 'border-left-width', of: '.vane-spinner', side: 'top' },
    ],
  },
  progress: {
    specimen: <Progress value={60} aria-label="Upload"/>,
    width: [90, 90],
    edges: '.vane-progress',
    marks: [
      { ...HEIGHT, of: '.vane-progress' },
      { ...CORNER, corner: 'top-right', of: '.vane-progress' },
    ],
  },
  avatar: {
    specimen: <Avatar name="Ada Lovelace"/>,
    edges: '.vane-avatar',
    marks: [
      { ...HEIGHT, of: '.vane-avatar' },
      { word: 'Width', measure: 'width', of: '.vane-avatar', side: 'bottom' },
      { ...TEXT, of: '.vane-avatar', side: 'right' },
    ],
  },
  breadcrumb: {
    specimen: <Breadcrumb><BreadcrumbItem href="#">Home</BreadcrumbItem><BreadcrumbItem href="#">Docs</BreadcrumbItem><BreadcrumbItem>Button</BreadcrumbItem></Breadcrumb>,
    marks: [
      { word: 'Gap', measure: 'gap', of: 'li + li .vane-breadcrumb-separator', to: 'li + li .vane-breadcrumb-item', side: 'top' },
      { word: 'Icon', measure: 'width', of: '.vane-breadcrumb-chevron', side: 'bottom' },
      { ...TEXT, of: '[aria-current=page]' },
      { ...LINE, of: '[aria-current=page]' },
    ],
  },

  /* ---------- form ---------- */
  input: {
    specimen: <Input aria-label="Search" startSection={<Search/>} placeholder="Find a project"/>,
    width: [180, 160],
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
    specimen: <Label md row><Checkbox defaultChecked/>Remember me</Label>,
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
    specimen: <Label>Email<Input placeholder="you@example.com"/></Label>,
    width: [180, 160],
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-label-text', to: '.vane-input', side: 'left' },
      { ...TEXT, of: '.vane-label-text', side: 'top' },
      { ...LINE, of: '.vane-label-text' },
    ],
  },
  field: {
    specimen: <Field label="Email" description="We never share it."><Input placeholder="you@example.com"/></Field>,
    width: [190, 165],
    height: [360, 260],
    edges: '.vane-input',
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-label', to: '.vane-input', side: 'left' },
      { ...HEIGHT, of: '.vane-input' },
      { ...TEXT, of: '.vane-label', side: 'top' },
      { ...CORNER, corner: 'top-right', of: '.vane-input', side: 'right' },
    ],
  },
  textarea: {
    specimen: <Textarea rows={3} aria-label="Comment" defaultValue={'The dates look right.\nCan we add last year?'}/>,
    width: [200, 180],
    edges: '.vane-textarea',
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-textarea', side: 'bottom' },
      { ...CORNER, of: '.vane-textarea' },
      { ...TEXT, of: '.vane-textarea', side: 'top' },
      { ...LINE, of: '.vane-textarea' },
      { ...HEIGHT, of: '.vane-textarea' },
    ],
  },
  select: {
    specimen: <Select aria-label="Country"><option>Portugal</option></Select>,
    width: [150, 140],
    edges: '.vane-select',
    marks: [
      { ...HEIGHT, of: '.vane-select' },
      { word: 'Padding', measure: 'padding-left', of: '.vane-select', side: 'bottom' },
      { ...CORNER, of: '.vane-select' },
      { word: 'Icon', measure: 'height', of: '.vane-select-chevron svg', side: 'right' },
      { ...TEXT, of: '.vane-select' },
    ],
  },
  radio: {
    specimen: <Label md row><Radio defaultChecked/>Every month</Label>,
    edges: '.vane-radio',
    marks: [
      { ...HEIGHT, of: '.vane-radio' },
      { word: 'Gap', measure: 'gap', of: '.vane-label > :first-child', to: '.vane-label-text', side: 'top' },
      { ...TEXT, of: '.vane-label-text' },
      { ...LINE, of: '.vane-label-text' },
    ],
  },
  'segmented-control': {
    specimen: (
      <SegmentedControl aria-label="Status" defaultValue="open">
        <SegmentedControlItem value="open">Open</SegmentedControlItem>
        <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
      </SegmentedControl>
    ),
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
    specimen: <Label md row><Switch defaultChecked/>Email me</Label>,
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
    specimen: <Text>The report is ready. We sent it to everyone on the team.</Text>,
    width: [250, 220],
    marks: [
      { ...LINE, of: '.vane-text' },
      { ...TEXT, of: '.vane-text', side: 'top' },
    ],
  },
  'page-title': {
    specimen: <PageTitle>Pricing</PageTitle>,
    marks: [
      { ...LINE, of: '.vane-page-title' },
      { ...TEXT, of: '.vane-page-title' },
    ],
  },
  'section-title': {
    specimen: <SectionTitle>Plans for teams</SectionTitle>,
    marks: [
      { ...LINE, of: '.vane-section-title' },
      { ...TEXT, of: '.vane-section-title' },
    ],
  },
  title: {
    specimen: <Title>Weekly report</Title>,
    marks: [
      { ...LINE, of: '.vane-title' },
      { ...TEXT, of: '.vane-title' },
    ],
  },
  list: {
    specimen: <List><ListItem>Invite your team</ListItem><ListItem>Pick a plan</ListItem><ListItem>Start building</ListItem></List>,
    height: [340, 260],
    marks: [
      { word: 'Indent', measure: 'padding-left', of: '.vane-list', side: 'bottom' },
      { ...TEXT, of: '.vane-list-item', side: 'top' },
      { ...LINE, of: '.vane-list-item' },
      { word: 'Gap', measure: 'gap', of: '.vane-list-item', to: '.vane-list-item + .vane-list-item', side: 'left' },
    ],
  },
  blockquote: {
    specimen: <Blockquote>Good design is as little design as possible.</Blockquote>,
    width: [230, 200],
    marks: [
      { word: 'Bar', measure: 'border-left-width', of: '.vane-blockquote', side: 'top' },
      { word: 'Padding', measure: 'padding-left', of: '.vane-blockquote', side: 'bottom' },
      { ...TEXT, of: '.vane-blockquote', side: 'top' },
      { ...LINE, of: '.vane-blockquote' },
    ],
  },

  /* ---------- layout ---------- */
  card: {
    specimen: <ReportCard/>,
    width: [260, 212],
    height: [420, 300],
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
    specimen: <Row><Button>Back</Button><Button>Skip</Button><Button filled>Next</Button></Row>,
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-button', to: '.vane-button + .vane-button', side: 'top' },
      { word: 'Height', measure: 'height', of: '.vane-button', side: 'left' },
    ],
  },
  col: {
    specimen: <Col><Text>Name</Text><Text>Email</Text><Text>Role</Text></Col>,
    height: [340, 280],
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-text', to: '.vane-text + .vane-text', side: 'left' },
      { ...LINE, of: '.vane-text' },
    ],
  },
  stack: {
    specimen: <Stack><Button>Profile</Button><Button>Billing</Button></Stack>,
    height: [360, 300],
    marks: [
      { word: 'Padding', measure: 'padding-left', of: '.vane-stack', side: 'bottom', around: true },
      { word: 'Gap', measure: 'gap', of: '.vane-button', to: '.vane-button + .vane-button', side: 'left' },
    ],
  },
  accordion: {
    specimen: (
      <Accordion>
        <AccordionItem title="What does it cost?" defaultOpen><Text>Nothing. It is open source.</Text></AccordionItem>
        <AccordionItem title="Can I theme it?"><Text>Yes.</Text></AccordionItem>
      </Accordion>
    ),
    width: [280, 230],
    height: [400, 280],
    edges: '.vane-accordion',
    marks: [
      { word: 'Row', measure: 'height', of: '.vane-accordion-item + .vane-accordion-item .vane-accordion-summary', side: 'left' },
      { word: 'Padding', measure: 'padding-left', of: '.vane-accordion-summary', side: 'bottom' },
      { ...CORNER, of: '.vane-accordion' },
      { word: 'Icon', measure: 'height', of: '.vane-accordion-chevron svg', side: 'right' },
      { ...TEXT, of: '.vane-accordion-title', side: 'top' },
    ],
  },
  grid: {
    specimen: <Grid3 noCollapse><Card>One</Card><Card>Two</Card><Card>Three</Card></Grid3>,
    width: [332, 260],
    edges: '.vane-card',
    marks: [
      { word: 'Gap', measure: 'gap', of: '.vane-card', to: '.vane-card + .vane-card', side: 'top' },
      { word: 'Width', measure: 'width', of: '.vane-card', side: 'bottom' },
    ],
  },
  img: {
    specimen: <Img src="/puppy.webp" alt="" width={120} height={120}/>,
    height: [380, 300],
    edges: '.vane-img',
    marks: [
      { ...CORNER, of: '.vane-img' },
      { word: 'Height', measure: 'height', of: '.vane-img', side: 'left' },
      { word: 'Width', measure: 'width', of: '.vane-img', side: 'bottom' },
    ],
  },
  table: {
    specimen: (
      <Table>
        <Thead><Tr><Th>Plan</Th><Th>Seats</Th><Th textRight>Price</Th></Tr></Thead>
        <Tbody>
          <Tr><Td>Team</Td><Td>10</Td><Td textRight>$120</Td></Tr>
          <Tr><Td>Company</Td><Td>50</Td><Td textRight>$480</Td></Tr>
        </Tbody>
      </Table>
    ),
    width: [260, 210],
    height: [340, 260],
    marks: [
      { word: 'Row', measure: 'height', of: 'tbody tr', side: 'left' },
      { word: 'Padding', measure: 'padding-left', of: 'tbody td', side: 'bottom' },
      { ...TEXT, of: 'th + th', side: 'top' },
      { ...LINE, of: 'td:last-child' },
    ],
  },
};

/** The pages that open with the size ladder: the five Button sizes on one ruler */
export const ladderPages = new Set(['spacing-and-layout']);
