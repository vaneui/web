import { useState, type ReactNode } from "react";
import { Avatar, Button, Card, Chip, Col, Container, IconButton, Kbd, Row, Section, Select, Table, Tbody, Td, Text, Textarea, Th,
  Thead, Tooltip, Tr } from "@vaneui/ui";

// One accent hue for the chart: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const PlusIcon = () => <Svg><path d="M12 5v14M5 12h14" /></Svg>;
const HistoryIcon = () => <Svg><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2" /></Svg>;
const CopyIcon = () => <Svg><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></Svg>;
const ThumbIcon = () => <Svg><path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7" /></Svg>;
const RetryIcon = () => <Svg><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7" /></Svg>;
const ClipIcon = () => <Svg><path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" /></Svg>;
const TicketIcon = () => <Svg size={14}><path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 0 0-4V4H3zM13 4v16" /></Svg>;
const SendIcon = () => <Svg><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;
const SourceIcon = () => <Svg size={14}><path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /></Svg>;
const SaveIcon = () => <Svg size={14}><path d="M6 3h12v18l-6-4-6 4z" /></Svg>;

function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Net MRR change in November by plan: growth in the accent, losses in the danger colour */
const plans = [
  { plan: "Starter", change: 1240 },
  { plan: "Pro", change: 2100 },
  { plan: "Business", change: -9820 },
];
function ChangeBar({ value }: { value: number }) {
  const W = 160, mid = W * 0.72, scale = (W * 0.7) / 9820;
  const w = Math.abs(value) * scale;
  return (
    <svg viewBox={`0 0 ${W} 14`} preserveAspectRatio="none" className="block w-full h-3.5" aria-hidden="true">
      <line x1={mid} x2={mid} y1="0" y2="14" stroke="currentColor" strokeOpacity="0.25" vectorEffect="non-scaling-stroke" />
      {value >= 0
        ? <rect x={mid} y="2" width={w} height="10" rx="2" style={{ fill: ACCENT }} />
        : <rect x={mid - w} y="2" width={w} height="10" rx="2" style={{ fill: "var(--seed-danger, var(--color-text-danger))" }} />}
    </svg>
  );
}

const lost = [
  { name: "Brightwave", mrr: "$3,960", why: "Moved to an in-house tool" },
  { name: "Tidewell", mrr: "$3,420", why: "Budget cut, may return in Q2" },
  { name: "Quarry Supply", mrr: "$2,440", why: "Closed the business" },
];

export function AiChat() {
  const [tickets, setTickets] = useState(true);

  return (
    <Col noGap className="min-h-dvh">
      <Row tag="header" justifyBetween borderB padding>
        <Row sm>
          <Logo />
          <Text fontSemibold>Ask Fieldnote</Text>
          <Select xs aria-label="Workspace" defaultValue="growth" autosize mobileHide>
            <option value="growth">Growth team</option>
            <option value="finance">Finance</option>
          </Select>
        </Row>
        <Row xs>
          <Tooltip content="Past chats"><IconButton ghost secondary aria-label="Past chats"><HistoryIcon /></IconButton></Tooltip>
          <Tooltip content="New chat"><IconButton ghost secondary aria-label="New chat"><PlusIcon /></IconButton></Tooltip>
        </Row>
      </Row>

      <Section tag="main" flex1>
        <Container>
          <Col xl wFull className="max-w-3xl">
            {/* The question */}
            <Row justifyEnd itemsStart sm>
              <Card sm secondary className="max-w-lg">
                <Text>Why did MRR drop in November? Break it down by plan.</Text>
              </Card>
              <Avatar sm src="/images/avatars/ana-diaz.svg" name="Ana Diaz" alt="" />
            </Row>

            {/* The answer: a short read, a chart, the accounts behind it and where it came from */}
            <Row itemsStart>
              <Logo size={32} />
              <Col flex1 minW0>
                <Text>
                  MRR fell by <Text tag="span" fontSemibold tabularNums>$6,480 (6.2%)</Text> in November. Starter and Pro grew, but three Business
                  accounts cancelled in the same week and took $9,820 with them.
                </Text>

                <Card sm>
                  <Text xs fontMedium secondary>Net MRR change in November, by plan</Text>
                  <Table sm alignMiddle tabularNums noBorder>
                    <Tbody>
                      {plans.map((p) => (
                        <Tr key={p.plan}>
                          <Td className="pl-0">{p.plan}</Td>
                          <Td wFull><ChangeBar value={p.change} /></Td>
                          <Td textRight className="pr-0">
                            <Text tag="span" inheritSize whitespaceNowrap danger={p.change < 0} success={p.change > 0}>
                              {p.change > 0 ? "+" : "−"}${Math.abs(p.change).toLocaleString("en-US")}
                            </Text>
                          </Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Card>

                <Card sm noPadding overflowXAuto>
                  <Table sm alignMiddle tabularNums>
                    <Thead>
                      <Tr>
                        <Th>Account</Th>
                        <Th textRight>Lost MRR</Th>
                        <Th>Reason given</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {lost.map((a) => (
                        <Tr key={a.name}>
                          <Td><Text tag="span" inheritSize fontMedium>{a.name}</Text></Td>
                          <Td textRight>{a.mrr}</Td>
                          <Td secondary>{a.why}</Td>
                        </Tr>
                      ))}
                    </Tbody>
                  </Table>
                </Card>

                <Text>
                  Without them MRR would have grown 3.1%. Brightwave opened four support tickets about CSV exports in October, so it is worth
                  checking which other accounts are stuck on the same thing.
                </Text>

                <Row xs flexWrap>
                  <Text xs secondary>Sources</Text>
                  <Chip sm href="/reports/mrr-movement"><SourceIcon /> MRR movement report</Chip>
                  <Chip sm href="/customers?status=cancelled"><SourceIcon /> Stripe cancellations</Chip>
                  <Chip sm href="/support?tag=exports"><TicketIcon /> 14 support tickets</Chip>
                </Row>

                <Row justifyBetween flexWrap>
                  <Row xs>
                    <IconButton ghost secondary aria-label="Copy the answer"><CopyIcon /></IconButton>
                    <IconButton ghost secondary aria-label="Good answer"><ThumbIcon /></IconButton>
                    <IconButton ghost secondary aria-label="Answer again"><RetryIcon /></IconButton>
                  </Row>
                  <Button><SaveIcon /> Save as a report</Button>
                </Row>

                <Col sm>
                  <Text xs secondary>Ask next</Text>
                  <Row sm flexWrap>
                    <Chip tag="button" type="button" cursorPointer focusVisible>Which accounts look at risk now?</Chip>
                    <Chip tag="button" type="button" cursorPointer focusVisible>Compare with November last year</Chip>
                  </Row>
                </Col>
              </Col>
            </Row>
          </Col>
        </Container>
      </Section>

      {/* The prompt box stays at the bottom of the screen */}
      <Section sm sticky primary className="bottom-0">
        <Container>
          <Card tag="form" onSubmit={(e) => e.preventDefault()} wFull shadow className="max-w-3xl">
            <Textarea autosize rows={1} noBorder noInsetRing transparent aria-label="Message" placeholder="Ask about revenue, customers or churn" />
            <Row justifyBetween>
              <Row sm>
                <IconButton type="button" ghost secondary aria-label="Attach a file"><ClipIcon /></IconButton>
                <Chip tag="button" type="button" sm cursorPointer focusVisible accent={tickets} aria-pressed={tickets}
                      onClick={() => setTickets((on) => !on)}><TicketIcon /> Include support tickets</Chip>
              </Row>
              <Row sm>
                <Text xs tertiary mobileHide><Kbd xs>Enter</Kbd> to send</Text>
                <IconButton type="submit" filled aria-label="Send"><SendIcon /></IconButton>
              </Row>
            </Row>
          </Card>
        </Container>
      </Section>
    </Col>
  );
}
