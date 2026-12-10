import { useState, type ReactNode } from "react";
import { Badge, Card, Chip, Col, Container, Grid2, Grid3, IconButton, Link, PageTitle, Row, Section, Text, Textarea, Title } from "@vaneui/ui";

// One accent hue: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const SendIcon = () => <Svg><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;
const ClipIcon = () => <Svg><path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" /></Svg>;
const ChatIcon = () => <Svg size={14}><path d="M4 5h16v11H8l-4 4z" /></Svg>;
const UpIcon = () => <Svg size={12}><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></Svg>;
const DownIcon = () => <Svg size={12}><path d="m3 7 6 6 4-4 8 8M21 11v6h-6" /></Svg>;

function Logo() {
  return (
    <svg width="44" height="44" viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const sources = ["Stripe", "Support tickets", "CRM notes"];

const prompts = [
  { title: "Explain this month's churn", text: "Which accounts left, how much MRR they took and what they said.",
    icon: <Svg><path d="m3 7 6 6 4-4 8 8M21 11v6h-6" /></Svg> },
  { title: "Forecast Q1 revenue", text: "Three scenarios from the last twelve months of growth and churn.",
    icon: <Svg><path d="M3 20h18M5 16l4-5 4 3 6-8" /><path d="M15 6h4v4" /></Svg> },
  { title: "Find accounts ready to upgrade", text: "Teams close to their seat or event limits on Starter and Pro.",
    icon: <Svg><path d="M12 19V5M6 11l6-6 6 6" /></Svg> },
  { title: "Draft the board update", text: "MRR, NRR and the top movers, written up as a one-page memo.",
    icon: <Svg><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" /></Svg> },
];

const changes = [
  { label: "MRR", value: "$104,200", delta: "+2.4%", up: true },
  { label: "New trials", value: "86", delta: "+12", up: true },
  { label: "Failed payments", value: "3", delta: "+2", up: false },
];

const recent = [
  { title: "Why did Brightwave cancel?", when: "Yesterday" },
  { title: "NRR by plan, last 4 quarters", when: "Mon" },
  { title: "Customers on annual plans renewing in January", when: "Dec 4" },
];

export function SuggestedPrompts() {
  const [on, setOn] = useState(["Stripe", "Support tickets"]);
  const toggle = (s: string) => setOn((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));

  return (
    <Section tag="main" justifyCenter className="min-h-dvh">
      <Container>
        <Col xl wFull className="max-w-3xl">
          <Col itemsCenter>
            <Logo />
            <Col xs itemsCenter>
              <PageTitle textCenter>Good morning, Ana</PageTitle>
              <Text lg secondary textCenter>Here is what moved since Friday. What should we look into?</Text>
            </Col>
          </Col>

          {/* Three numbers that changed, so the first question has a starting point */}
          <Card noPadding overflowHidden>
            <Grid3 divided className="max-tablet:grid-cols-3 max-mobile:grid-cols-1">
              {changes.map((c) => (
                <Row key={c.label} justifyBetween padding>
                  <Col noGap>
                    <Text xs secondary>{c.label}</Text>
                    <Text lg fontSemibold tabularNums>{c.value}</Text>
                  </Col>
                  <Badge success={c.up} danger={!c.up}>{c.up ? <UpIcon /> : <DownIcon />} {c.delta}</Badge>
                </Row>
              ))}
            </Grid3>
          </Card>

          <Card tag="form" onSubmit={(e) => e.preventDefault()} shadow>
            <Textarea autosize rows={2} noBorder noInsetRing transparent aria-label="Message"
                      placeholder="Ask about revenue, customers or churn" />
            <Row justifyBetween itemsEnd>
              <Row xs flexWrap role="group" aria-label="Sources to search">
                <IconButton type="button" ghost secondary aria-label="Attach a file"><ClipIcon /></IconButton>
                {sources.map((s) => (
                  <Chip key={s} tag="button" type="button" sm cursorPointer focusVisible accent={on.includes(s)} aria-pressed={on.includes(s)}
                        onClick={() => toggle(s)}>{s}</Chip>
                ))}
              </Row>
              <IconButton type="submit" filled aria-label="Send"><SendIcon /></IconButton>
            </Row>
          </Card>

          <Grid2 sm>
            {prompts.map((p) => (
              <Card key={p.title} tag="button" type="button" sm row itemsStart textLeft cursorPointer focusVisible>
                <Col accent pill itemsCenter justifyCenter noShrink className="size-8">{p.icon}</Col>
                <Col xs noGap>
                  <Text tag="span" sm fontSemibold>{p.title}</Text>
                  <Text tag="span" sm secondary>{p.text}</Text>
                </Col>
              </Card>
            ))}
          </Grid2>

          <Col sm>
            <Row justifyBetween>
              <Title tag="h2" sm>Recent chats</Title>
              <Link href="/ask/history" sm>See all</Link>
            </Row>
            <Col tag="ul" noGap>
              {recent.map((r) => (
                <Row key={r.title} tag="li" justifyBetween paddingY borderT>
                  <Row sm minW0>
                    <Text tag="span" tertiary><ChatIcon /></Text>
                    <Link href="/ask/chat" sm primary noUnderline truncate>{r.title}</Link>
                  </Row>
                  <Text xs tertiary whitespaceNowrap>{r.when}</Text>
                </Row>
              ))}
            </Col>
          </Col>
        </Col>
      </Container>
    </Section>
  );
}
