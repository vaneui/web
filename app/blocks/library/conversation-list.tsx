import {
  Avatar, Badge, Col, IconButton, Input, NavLink, Row, SegmentedControl, SegmentedControlItem, Text, Title, type ColProps,
} from "@vaneui/ui";
import { ACCENT, Svg, face } from "./_shared";

export const conversations = [
  { id: "m1", name: "Maya Okafor", avatar: "maya-okafor", company: "Halcyon Labs", subject: "Board pack shows last month's churn", preview: "Perfect, thank you! Can we make it refresh on its own before each board meeting?", time: "9:40", tag: "Bug", unread: true },
  { id: "m2", name: "Jonas Lindqvist", avatar: "jonas-lindqvist", company: "Brightwave", subject: "Adding two seats mid-cycle", preview: "If we add two seats today, do we pay the full month or only the days left?", time: "8:52", tag: "Billing", unread: true },
  { id: "m3", name: "Ravi Menon", avatar: "ravi-menon", company: "Kettle & Co", subject: "Export cohorts to a spreadsheet", preview: "Is there a way to keep the cohort table in sync with our finance sheet?", time: "Yesterday", tag: "Question" },
  { id: "m4", name: "Lucía Fernández", avatar: "lucia-fernandez", company: "Orbital Freight", subject: "Card declined on renewal", preview: "Our finance team changed cards last week, so the renewal went to the old one.", time: "Yesterday", tag: "Billing" },
  { id: "m5", name: "Amara Nwosu", avatar: "amara-nwosu", company: "Pinecrest Health", subject: "Single sign-on for 40 people", preview: "Our IT team asks whether you support SAML before we roll out to the clinic staff.", time: "Mon", tag: "Question" },
  { id: "m6", name: "Hannah Weiss", avatar: "hannah-weiss", company: "Lumen Studio", subject: "Cancel at the end of the term", preview: "We are pausing the studio over winter, so please stop the plan in January.", time: "Mon", tag: "Billing" },
];

/** A support inbox list: title with the open count, a filter, search and conversations with unread dots and tags */
export function ConversationList({ selectedId, ...props }: { selectedId?: string } & ColProps) {
  return (
    <Col tag="nav" aria-label="Conversations" noGap borderR noShrink tabletWFull className="w-96" {...props}>
      <Col padding gapSm borderB>
        <Row justifyBetween>
          <Row sm>
            <Title tag="h1">Support</Title>
            <Badge accent>12 open</Badge>
          </Row>
          <IconButton ghost secondary aria-label="New conversation"><Svg><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></Svg></IconButton>
        </Row>
        <SegmentedControl aria-label="Show" defaultValue="open" wFull>
          <SegmentedControlItem value="open">Open</SegmentedControlItem>
          <SegmentedControlItem value="mine">Mine</SegmentedControlItem>
          <SegmentedControlItem value="closed">Closed</SegmentedControlItem>
        </SegmentedControl>
        <Input type="search" aria-label="Search conversations" placeholder="Search conversations" startSection={<Svg size={14}><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>} />
      </Col>
      <Col noGap divided overflowYAuto>
        {conversations.map((c) => (
          <NavLink key={c.id} href={`/support/${c.id}`} active={c.id === selectedId} secondary={c.id !== selectedId} sharp md itemsStart>
            <Avatar sm src={face(c.avatar)} name={c.name} alt="" />
            <Col noGap flex1 minW0>
              <Row justifyBetween>
                <Text sm fontMedium={!c.unread} fontSemibold={c.unread} primary truncate>{c.name}</Text>
                <Row xs noShrink>
                  <Text xs tertiary>{c.time}</Text>
                  {c.unread ? <svg width="8" height="8" role="img" aria-label="Unread"><circle cx="4" cy="4" r="4" style={{ fill: ACCENT }} /></svg> : null}
                </Row>
              </Row>
              <Text sm primary truncate wFull>{c.subject}</Text>
              <Text xs secondary truncate wFull>{c.preview}</Text>
              <Row xs marginT>
                <Badge xs>{c.tag}</Badge>
                <Text xs tertiary>{c.company}</Text>
              </Row>
            </Col>
          </NavLink>
        ))}
      </Col>
    </Col>
  );
}
