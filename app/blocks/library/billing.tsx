import type { ReactNode } from "react";
import {
  Badge, Button, Card, Col, Container, Divider, IconButton, Progress, Row, Table, Tbody, Td, Text, Th, Thead, Title, Tr,
} from "@vaneui/ui";

const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const usage = [
  { label: "Tracked revenue", used: "$128,430", limit: "$250,000", value: 51 },
  { label: "Events this month", used: "72,140", limit: "100,000", value: 72, note: "At this pace you reach the limit around Dec 22." },
  { label: "Seats", used: "8", limit: "10", value: 80 },
];

const invoices = [
  { id: "FN-2026-0412", date: "Dec 4, 2026", text: "Growth plan, monthly", amount: "$149.00", status: "Paid" },
  { id: "FN-2026-0377", date: "Nov 4, 2026", text: "Growth plan, monthly", amount: "$149.00", status: "Paid" },
  { id: "FN-2026-0351", date: "Oct 18, 2026", text: "2 extra seats, prorated", amount: "$31.40", status: "Paid" },
  { id: "FN-2026-0336", date: "Oct 4, 2026", text: "Growth plan, monthly", amount: "$149.00", status: "Paid" },
  { id: "FN-2026-0298", date: "Sep 4, 2026", text: "Starter plan, monthly", amount: "$49.00", status: "Refunded" },
  { id: "FN-2026-0261", date: "Aug 4, 2026", text: "Starter plan, monthly", amount: "$49.00", status: "Paid" },
];

// A card picture drawn in SVG: the accent hue with the text color on top
function PaymentCard() {
  return (
    <svg viewBox="0 0 320 196" className="w-full h-auto" role="img" aria-label="Visa card ending in 4242, expires 09/28">
      <defs>
        <linearGradient id="billing-card" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: ACCENT }} />
          <stop offset="1" style={{ stopColor: `color-mix(in oklab, ${ACCENT} 55%, black)` }} />
        </linearGradient>
      </defs>
      <rect width="320" height="196" rx="16" fill="url(#billing-card)" />
      <circle cx="268" cy="-10" r="90" fill="white" fillOpacity="0.07" />
      <circle cx="300" cy="190" r="70" fill="white" fillOpacity="0.06" />
      <rect x="24" y="58" width="40" height="30" rx="6" fill="white" fillOpacity="0.85" />
      <path d="M24 73h40M44 58v30" stroke={ACCENT} strokeOpacity="0.5" />
      <text x="24" y="40" fill="white" fontSize="13" fontWeight="600">Fieldnote Inc.</text>
      <text x="24" y="130" fill="white" fontSize="18" letterSpacing="2.5" fontFamily="ui-monospace, monospace">•••• •••• •••• 4242</text>
      <text x="24" y="170" fill="white" fillOpacity="0.75" fontSize="11">ANA DIAZ</text>
      <text x="150" y="170" fill="white" fillOpacity="0.75" fontSize="11">09/28</text>
      <text x="296" y="172" fill="white" fontSize="20" fontWeight="800" fontStyle="italic" textAnchor="end">VISA</text>
    </svg>
  );
}

export function Billing() {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Container tag="main" primary transparent itemsStretch>
        <Col lg className="p-6 max-mobile:p-4">
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Billing</Title>
              <Text secondary>The plan, usage and invoices of the Growth team workspace.</Text>
            </Col>
            <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Download all invoices</Button>
          </Row>

          <Row itemsStretch tabletStack>
            <Card flex1 minW0 lg>
              <Row justifyBetween itemsStart flexWrap>
                <Col xs noGap>
                  <Row sm>
                    <Title tag="h2">Growth plan</Title>
                    <Badge success dot>Active</Badge>
                  </Row>
                  <Text sm secondary>Billed monthly. Renews on Jan 4, 2027.</Text>
                </Col>
                <Row xs itemsEnd tabularNums>
                  <Title tag="p" xl>$149</Title>
                  <Text sm secondary className="pb-0.5">per month</Text>
                </Row>
              </Row>
              <Col noGap divided>
                {usage.map((u) => (
                  <Col key={u.label} sm paddingY>
                    <Row justifyBetween tabularNums>
                      <Text sm fontMedium>{u.label}</Text>
                      <Text sm secondary><Text tag="span" inheritSize primary fontMedium>{u.used}</Text> of {u.limit}</Text>
                    </Row>
                    <Progress sm accent={!u.note} warning={!!u.note} value={u.value} aria-label={`${u.label} used`} />
                    {u.note ? <Text xs warning>{u.note}</Text> : null}
                  </Col>
                ))}
              </Col>
              <Row sm flexWrap>
                <Button filled>Upgrade to Scale</Button>
                <Button secondary>Compare plans</Button>
                <Button ghost secondary>Cancel plan</Button>
              </Row>
            </Card>

            <Card lg tabletWFull className="w-[360px]">
              <Row justifyBetween>
                <Title tag="h2">Payment method</Title>
                <Button ghost secondary>Update</Button>
              </Row>
              <PaymentCard />
              <Col noGap divided>
                <Row justifyBetween sm paddingY>
                  <Text sm secondary>Billing email</Text>
                  <Text sm>ana@fieldnote.app</Text>
                </Row>
                <Row justifyBetween sm paddingY>
                  <Text sm secondary>Company</Text>
                  <Text sm>Fieldnote Inc.</Text>
                </Row>
                <Row justifyBetween sm paddingY>
                  <Text sm secondary>VAT number</Text>
                  <Text sm tabularNums>ES B12345678</Text>
                </Row>
              </Col>
            </Card>
          </Row>

          <Card noPadding noGap>
            <Row justifyBetween className="px-5 py-4">
              <Col noGap>
                <Title tag="h2">Invoices</Title>
                <Text sm secondary>Sent to ana@fieldnote.app on the day they are paid.</Text>
              </Col>
            </Row>
            <Col noGap relative overflowXAuto borderT>
              <Table hoverable alignMiddle tabularNums>
                <Thead>
                  <Tr>
                    <Th secondary fontMedium className="pl-5">Invoice</Th>
                    <Th secondary fontMedium>Date</Th>
                    <Th secondary fontMedium>Description</Th>
                    <Th secondary fontMedium textRight>Amount</Th>
                    <Th secondary fontMedium>Status</Th>
                    <Th className="w-12"><Text srOnly>Download</Text></Th>
                  </Tr>
                </Thead>
                <Tbody>
                  {invoices.map((inv) => (
                    <Tr key={inv.id}>
                      <Td className="pl-5"><Text sm fontMedium whitespaceNowrap>{inv.id}</Text></Td>
                      <Td><Text sm secondary whitespaceNowrap>{inv.date}</Text></Td>
                      <Td><Text sm whitespaceNowrap>{inv.text}</Text></Td>
                      <Td textRight>{inv.amount}</Td>
                      <Td>{inv.status === "Paid" ? <Badge success dot>Paid</Badge> : <Badge dot>Refunded</Badge>}</Td>
                      <Td>
                        <IconButton xs ghost secondary href={`/invoices/${inv.id}.pdf`} aria-label={`Download ${inv.id} as PDF`}>
                          <Svg size={14}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg>
                        </IconButton>
                      </Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            </Col>
            <Divider />
            <Row justifyBetween className="px-5 py-3">
              <Text xs tertiary>6 invoices in 2026</Text>
              <Text xs tertiary tabularNums>Total paid $527.40</Text>
            </Row>
          </Card>
        </Col>
      </Container>
    </Col>
  );
}
