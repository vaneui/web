import type { ReactNode } from "react";
import {
  Avatar, Badge, Button, Card, Col, Divider, IconButton, Input, NavLink, Progress, Row, SegmentedControl, SegmentedControlItem,
  Text, Textarea, Title,
} from "@vaneui/ui";

const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const FileIcon = () => <Svg><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5" /></Svg>;

const conversations = [
  { id: "m1", name: "Maya Okafor", avatar: "maya-okafor", company: "Halcyon Labs", subject: "Board pack shows last month's churn", preview: "Perfect, thank you! Can we make it refresh on its own before each board meeting?", time: "9:40", tag: "Bug", unread: true },
  { id: "m2", name: "Jonas Lindqvist", avatar: "jonas-lindqvist", company: "Brightwave", subject: "Adding two seats mid-cycle", preview: "If we add two seats today, do we pay the full month or only the days left?", time: "8:52", tag: "Billing", unread: true },
  { id: "m3", name: "Ravi Menon", avatar: "ravi-menon", company: "Kettle & Co", subject: "Export cohorts to a spreadsheet", preview: "Is there a way to keep the cohort table in sync with our finance sheet?", time: "Yesterday", tag: "Question" },
  { id: "m4", name: "Lucía Fernández", avatar: "lucia-fernandez", company: "Orbital Freight", subject: "Card declined on renewal", preview: "Our finance team changed cards last week, so the renewal went to the old one.", time: "Yesterday", tag: "Billing" },
  { id: "m5", name: "Amara Nwosu", avatar: "amara-nwosu", company: "Pinecrest Health", subject: "Single sign-on for 40 people", preview: "Our IT team asks whether you support SAML before we roll out to the clinic staff.", time: "Mon", tag: "Question" },
  { id: "m6", name: "Hannah Weiss", avatar: "hannah-weiss", company: "Lumen Studio", subject: "Cancel at the end of the term", preview: "We are pausing the studio over winter, so please stop the plan in January.", time: "Mon", tag: "Billing" },
];

type Message =
  | { kind: "customer" | "team"; who: string; avatar: string; time: string; text: string; file?: string }
  | { kind: "note"; who: string; avatar: string; time: string; text: string }
  | { kind: "event"; text: string };

const thread: Message[] = [
  { kind: "customer", who: "Maya Okafor", avatar: "maya-okafor", time: "9:12", text: "Hi team, the December board pack still shows November's churn rate, 2.3%, while the dashboard says 1.9%. Which one is right? I present to our board on Friday.", file: "board-pack-december.pdf, 2.4 MB" },
  { kind: "event", text: "Sofia Rossi took this conversation, 9:20" },
  { kind: "note", who: "Kenji Sato", avatar: "kenji-sato", time: "9:24", text: "Board packs keep the numbers from the day they were made. Making it again picks up the closed month." },
  { kind: "team", who: "Sofia Rossi", avatar: "sofia-rossi", time: "9:31", text: "Hi Maya, the dashboard is right: churn was 1.9% in December. The pack kept the numbers from Dec 1, when it was made. I made it again for you, the new file is attached.", file: "board-pack-december-v2.pdf, 2.5 MB" },
  { kind: "customer", who: "Maya Okafor", avatar: "maya-okafor", time: "9:40", text: "Perfect, thank you! Can we make it refresh on its own before each board meeting?" },
];

function Attachment({ file }: { file: string }) {
  const [name, size] = file.split(", ");
  return (
    <Card sm noShrink wFit href={`/files/${name}`}>
      <Row sm>
        <Text tag="span" inheritSize danger><FileIcon /></Text>
        <Col noGap>
          <Text sm fontMedium primary>{name}</Text>
          <Text xs tertiary>{size}</Text>
        </Col>
      </Row>
    </Card>
  );
}

function Bubble({ m }: { m: Message }) {
  if (m.kind === "event") {
    return (
      <Row sm justifyCenter>
        <Divider className="flex-1" />
        <Text xs tertiary whitespaceNowrap>{m.text}</Text>
        <Divider className="flex-1" />
      </Row>
    );
  }
  return (
    <Row itemsStart>
      <Avatar sm src={face(m.avatar)} name={m.who} />
      <Col sm flex1 minW0>
        <Row xs>
          <Text sm fontMedium>{m.who}</Text>
          {m.kind === "note" ? <Badge xs warning>Internal note</Badge> : null}
          {m.kind === "team" ? <Badge xs>Fieldnote</Badge> : null}
          <Text xs tertiary>{m.time}</Text>
        </Row>
        <Card sm warning={m.kind === "note"} accent={m.kind === "team"} className="max-w-xl">
          <Text sm primary>{m.text}</Text>
        </Card>
        {"file" in m && m.file ? <Attachment file={m.file} /> : null}
      </Col>
    </Row>
  );
}

export function Inbox({ selectedId }: { selectedId?: string }) {
  const selected = conversations.find((c) => c.id === selectedId);
  return (
    <Row noGap itemsStretch className="min-h-dvh">
      {/* The list */}
      <Col tag="nav" aria-label="Conversations" noGap borderR noShrink tabletHide={!!selected} tabletWFull className="w-96">
        <Col sm className="p-4" borderB>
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
            <NavLink key={c.id} href={`/support/${c.id}`} active={c.id === selectedId} secondary={c.id !== selectedId} sharp className="py-3 items-start">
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
                <Row xs className="pt-1.5">
                  <Badge xs>{c.tag}</Badge>
                  <Text xs tertiary>{c.company}</Text>
                </Row>
              </Col>
            </NavLink>
          ))}
        </Col>
      </Col>

      {/* The open conversation */}
      <Col tag="main" flex1 minW0 noGap tabletHide={!selected}>
        {selected ? (
          <>
            <Row justifyBetween borderB className="min-h-16 px-4 py-3" flexWrap>
              <Row sm minW0>
                <IconButton href="/support" tabletShow ghost secondary aria-label="Back to conversations"><Svg><path d="m15 18-6-6 6-6" /></Svg></IconButton>
                <Col noGap minW0>
                  <Title tag="h2" truncate>{selected.subject}</Title>
                  <Text xs tertiary>{selected.name}, {selected.company}. Opened today at 9:12</Text>
                </Col>
              </Row>
              <Row sm>
                <Avatar xs src={face("sofia-rossi")} name="Sofia Rossi" mobileHide />
                <Button secondary mobileHide><Svg size={15}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg> Snooze</Button>
                <Button filled><Svg size={15}><path d="m5 12 5 5 9-10" /></Svg> Close</Button>
              </Row>
            </Row>
            <Row noGap itemsStretch flex1>
              <Col flex1 minW0 noGap>
                <Col lg flex1 className="p-6 max-mobile:p-4">
                  {thread.map((m, i) => <Bubble key={i} m={m} />)}
                </Col>
                <Col className="p-4 pt-0">
                  <Card sm noGap>
                    <Textarea autosize rows={2} aria-label="Reply" placeholder={`Reply to ${selected.name.split(" ")[0]}`} noBorder noInsetRing />
                    <Row justifyBetween>
                      <Row xs>
                        <IconButton ghost secondary aria-label="Attach a file"><Svg><path d="m21 11-8.5 8.5a5 5 0 0 1-7-7L14 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 7" /></Svg></IconButton>
                        <IconButton ghost secondary aria-label="Insert a saved reply"><Svg><path d="M4 6h16M4 12h10M4 18h7" /></Svg></IconButton>
                      </Row>
                      <Row sm>
                        <Button ghost secondary mobileHide>Add a note</Button>
                        <Button filled>Send</Button>
                      </Row>
                    </Row>
                  </Card>
                </Col>
              </Col>

              {/* The customer, from 1280px */}
              <Col tag="aside" aria-label="Customer" noShrink borderL desktopHide className="w-72 p-5">
                <Col sm itemsCenter textCenter>
                  <Avatar xl src={face(selected.avatar)} name={selected.name} />
                  <Col noGap itemsCenter>
                    <Text fontMedium>{selected.name}</Text>
                    <Text sm secondary>VP Finance, {selected.company}</Text>
                  </Col>
                </Col>
                <Col noGap divided tabularNums>
                  <Row justifyBetween sm paddingY><Text sm secondary>Plan</Text><Badge accent>Enterprise</Badge></Row>
                  <Row justifyBetween sm paddingY><Text sm secondary>Recurring revenue</Text><Text sm fontMedium>$4,800</Text></Row>
                  <Row justifyBetween sm paddingY><Text sm secondary>Customer since</Text><Text sm>Mar 2024</Text></Row>
                  <Col sm paddingY>
                    <Row justifyBetween><Text sm secondary>Health</Text><Text sm fontMedium>92</Text></Row>
                    <Progress xs success value={92} aria-label="Health score" />
                  </Col>
                </Col>
                <Col sm>
                  <Text xs tertiary fontMedium>Earlier conversations</Text>
                  <Col xs noGap>
                    <Text sm>Invite the finance team</Text>
                    <Text xs tertiary>Closed Nov 18</Text>
                  </Col>
                  <Col xs noGap>
                    <Text sm>Annual invoice with a PO number</Text>
                    <Text xs tertiary>Closed Oct 2</Text>
                  </Col>
                </Col>
              </Col>
            </Row>
          </>
        ) : (
          <Col flex1 itemsCenter justifyCenter textCenter className="p-6">
            <Text secondary>Pick a conversation to read it.</Text>
          </Col>
        )}
      </Col>
    </Row>
  );
}
