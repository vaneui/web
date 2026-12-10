import type { ReactNode } from "react";
import { Avatar, AvatarGroup, Badge, Button, Card, Col, Container, Grid3, Grid4, PageTitle, Row, Section, SegmentedControl,
  SegmentedControlItem, Skeleton, Text, Title } from "@vaneui/ui";

// One accent hue for the charts: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;
const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}
const PlusIcon = () => <Svg size={14}><path d="M12 5v14M5 12h14" /></Svg>;

const kpis = [
  { label: "Monthly recurring revenue", value: "$104,200", delta: "+6.3%" },
  { label: "Active customers", value: "1,284", delta: "+41" },
  { label: "Net revenue retention", value: "112%", delta: "+2 pts" },
  { label: "Revenue churn", value: "1.9%", delta: "−0.4 pts" },
];

const reports = [
  { name: "MRR movement", text: "New, expansion, contraction and churn, month by month.", every: "Daily", team: ["ana-diaz", "kenji-sato"],
    bars: [38, 44, 41, 52, 58, 55, 64, 70] },
  { name: "Cohort retention", text: "Revenue kept by signup month, for the last year.", every: "Weekly", team: ["sofia-rossi", "ana-diaz", "mei-chen"],
    bars: [70, 62, 57, 54, 51, 49, 48, 47] },
  { name: "Board pack", text: "MRR, NRR and top movers, sent on the first weekday.", every: "Monthly", team: ["kenji-sato", "omar-haddad"],
    bars: [30, 34, 40, 38, 46, 50, 57, 62] },
];

function Bars({ values }: { values: number[] }) {
  return (
    <svg viewBox="0 0 160 72" preserveAspectRatio="none" className="w-full h-28 block" aria-hidden="true">
      {values.map((v, i) => <rect key={i} x={4 + i * 20} y={72 - v} width="14" height={v} rx="3" style={{ fill: tint(i === values.length - 1 ? 100 : 35) }} />)}
    </svg>
  );
}

/**
 * The reports page while it loads: `skeleton` on the container turns every component inside into a
 * placeholder of the same size, so nothing moves when the data arrives. Charts are not components, so a
 * `Skeleton` box of the same height stands in for each one. The status line tells screen readers to wait.
 */
export function ProjectsLoading({ loading = true }: { loading?: boolean }) {
  return (
    <Section>
      <Text srOnly role="status">{loading ? "Loading reports" : ""}</Text>
      <Container itemsStretch skeleton={loading}>
        <Col lg>
          <Row justifyBetween flexWrap>
            <Col xs noGap>
              <PageTitle>Reports</PageTitle>
              <Text secondary>Saved views of your numbers, refreshed every hour.</Text>
            </Col>
            <Row sm>
              <SegmentedControl aria-label="Show" defaultValue="all" mobileHide>
                <SegmentedControlItem value="all">All</SegmentedControlItem>
                <SegmentedControlItem value="mine">Mine</SegmentedControlItem>
              </SegmentedControl>
              <Button filled><PlusIcon /> New report</Button>
            </Row>
          </Row>

          <Grid4 className="max-tablet:grid-cols-2">
            {kpis.map((k) => (
              <Card key={k.label}>
                <Text sm secondary>{k.label}</Text>
                <Row justifyBetween itemsEnd>
                  <Text xl fontSemibold tabularNums>{k.value}</Text>
                  <Badge success>{k.delta}</Badge>
                </Row>
              </Card>
            ))}
          </Grid4>

          <Grid3 className="max-tablet:grid-cols-3 max-mobile:grid-cols-1">
            {reports.map((r) => (
              <Card key={r.name}>
                <Row justifyBetween itemsStart>
                  <Title tag="h2">{r.name}</Title>
                  <Badge>{r.every}</Badge>
                </Row>
                <Text secondary>{r.text}</Text>
                {loading ? <Skeleton className="h-28" /> : <Bars values={r.bars} />}
                <Row justifyBetween>
                  <AvatarGroup sm aria-label="Shared with">
                    {r.team.map((f) => <Avatar key={f} src={face(f)} name={f.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")} />)}
                  </AvatarGroup>
                  <Text sm secondary>Updated 12 min ago</Text>
                </Row>
              </Card>
            ))}
          </Grid3>
        </Col>
      </Container>
    </Section>
  );
}
