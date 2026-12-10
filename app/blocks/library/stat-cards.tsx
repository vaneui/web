import type { ReactNode } from "react";
import {
  Avatar, Badge, Card, Col, Grid3, Grid4, IconButton, Progress, Row, SegmentedControl, SegmentedControlItem, Stack, Text, Title,
} from "@vaneui/ui";

// One accent hue for every chart; the rest takes the text color, so it follows light and dark.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;
// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const UpIcon = () => <Svg size={12}><path d="m3 17 6-6 4 4 8-8M15 7h6v6" /></Svg>;
const DownIcon = () => <Svg size={12}><path d="m3 7 6 6 4-4 8 8M15 17h6v-6" /></Svg>;
const MoreIcon = () => <Svg size={14}><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Svg>;

function Area({ data }: { data: number[] }) {
  const w = 240, h = 56, max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i * w) / (data.length - 1)},${4 + (h - 8) * (1 - (v - min) / (max - min || 1))}`);
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="w-full h-14" aria-hidden="true">
      <path d={`M${pts.join(" L")} L${w},${h} L0,${h} Z`} style={{ fill: tint(14) }} />
      <path d={`M${pts.join(" L")}`} fill="none" style={{ stroke: ACCENT }} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

function Bars({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data);
  return (
    <Row xs itemsEnd className="h-16">
      {data.map((v, i) => (
        <Col key={i} xs noGap flex1 itemsCenter>
          <svg width="100%" height={Math.round((v / max) * 44)} aria-hidden="true">
            <rect width="100%" height="100%" rx="2" style={{ fill: i === data.length - 1 ? ACCENT : tint(28) }} />
          </svg>
          <Text xs tertiary>{labels[i]}</Text>
        </Col>
      ))}
    </Row>
  );
}

function Ring({ value }: { value: number }) {
  const r = 34, c = 2 * Math.PI * r, shown = Math.min(value, 100) / 100;
  return (
    <svg width="88" height="88" viewBox="0 0 88 88" aria-hidden="true" style={{ flexShrink: 0 }}>
      <circle cx="44" cy="44" r={r} fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="9" />
      <circle cx="44" cy="44" r={r} fill="none" style={{ stroke: ACCENT }} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * shown} ${c}`} transform="rotate(-90 44 44)" />
    </svg>
  );
}

const plans = [
  { name: "Enterprise", share: 46, tone: 100 },
  { name: "Business", share: 31, tone: 62 },
  { name: "Pro", share: 17, tone: 36 },
  { name: "Starter", share: 6, tone: 18 },
];

const movers = [
  { company: "Brightwave", contact: "Jonas Lindqvist", avatar: "jonas-lindqvist", change: "+$700", note: "Moved to Business", up: true },
  { company: "Halcyon Labs", contact: "Maya Okafor", avatar: "maya-okafor", change: "+$600", note: "20 more seats", up: true },
  { company: "Lumen Studio", contact: "Hannah Weiss", avatar: "hannah-weiss", change: "-$1,250", note: "Canceled", up: false },
];

const today = [
  { label: "Signups", value: "18", note: "+5 on yesterday" },
  { label: "Upgrades", value: "4", note: "$1,420 new MRR" },
  { label: "Cancellations", value: "1", note: "$480 MRR" },
  { label: "Refunds", value: "$49", note: "1 refund" },
];

/** Revenue by plan as one bar split into segments, with a small gap between them */
function PlanSplit() {
  const starts = plans.map((_, i) => plans.slice(0, i).reduce((sum, p) => sum + p.share, 0));
  return (
    <Row pill overflowHidden role="img" aria-label={plans.map((p) => `${p.name} ${p.share}%`).join(", ")}>
      <svg width="100%" height="10" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true">
        {plans.map((p, i) => (
          <rect key={p.name} x={starts[i]} width={i < plans.length - 1 ? p.share - 1 : p.share} height="10" style={{ fill: tint(p.tone) }} />
        ))}
      </svg>
    </Row>
  );
}

export function StatCards() {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Stack lg flexNoWrap primary transparent tabularNums>
        <Row justifyBetween itemsEnd flexWrap>
          <Col xs noGap>
            <Title tag="h1" xl>Overview</Title>
            <Text secondary>December 1 to 10, compared with the same days in November.</Text>
          </Col>
          <SegmentedControl aria-label="Period" defaultValue="month">
            <SegmentedControlItem value="week">Week</SegmentedControlItem>
            <SegmentedControlItem value="month">Month</SegmentedControlItem>
            <SegmentedControlItem value="quarter">Quarter</SegmentedControlItem>
          </SegmentedControl>
        </Row>

        <Grid4 className="max-tablet:grid-cols-2">
          {/* A number with its trend */}
          <Card>
            <Row justifyBetween>
              <Text sm secondary>Recurring revenue</Text>
              <IconButton xs ghost secondary aria-label="More about recurring revenue"><MoreIcon /></IconButton>
            </Row>
            <Row sm itemsEnd flexWrap>
              <Title tag="p" xl>$128,430</Title>
              <Badge success><UpIcon /> 3.0%</Badge>
            </Row>
            <Area data={[98, 102, 101, 108, 112, 110, 118, 121, 124.6, 128.4]} />
          </Card>

          {/* Progress to a goal */}
          <Card>
            <Text sm secondary>New customers</Text>
            <Row xs itemsBaseline>
              <Title tag="p" xl>86</Title>
              <Text sm secondary>of 120 goal</Text>
            </Row>
            <Progress sm accent value={72} aria-label="New customers, 72% of the goal" />
            <Row justifyBetween>
              <Text xs tertiary>34 to go</Text>
              <Text xs tertiary>21 days left</Text>
            </Row>
          </Card>

          {/* Daily bars */}
          <Card>
            <Row justifyBetween>
              <Text sm secondary>Trials started</Text>
              <Badge success><UpIcon /> 12%</Badge>
            </Row>
            <Title tag="p" xl>214</Title>
            <Bars data={[24, 31, 28, 35, 22, 18, 36]} labels={["F", "S", "S", "M", "T", "W", "T"]} />
          </Card>

          {/* This period against the last one */}
          <Card>
            <Text sm secondary>Revenue per account</Text>
            <Row sm itemsEnd flexWrap>
              <Title tag="p" xl>$100.02</Title>
              <Badge danger><DownIcon /> 1.1%</Badge>
            </Row>
            <Col xs>
              <Row sm>
                <Text xs secondary className="w-16">December</Text>
                <svg width="56%" height="8" aria-hidden="true"><rect width="100%" height="8" rx="4" style={{ fill: ACCENT }} /></svg>
              </Row>
              <Row sm>
                <Text xs secondary className="w-16">November</Text>
                <svg width="57%" height="8" aria-hidden="true"><rect width="100%" height="8" rx="4" style={{ fill: tint(28) }} /></svg>
              </Row>
            </Col>
            <Text xs tertiary>Down while Starter grew faster</Text>
          </Card>
        </Grid4>

        <Grid3 className="max-tablet:grid-cols-1">
          {/* A split of one number */}
          <Card>
            <Text sm secondary>Recurring revenue by plan</Text>
            <PlanSplit />
            <Grid2Legend />
          </Card>

          {/* A gauge */}
          <Card>
            <Row lg>
              <Ring value={93} />
              <Col xs noGap>
                <Text sm secondary>Net revenue retention</Text>
                <Title tag="p" xl>112%</Title>
                <Text xs tertiary>93% of the way to 120% by June</Text>
              </Col>
            </Row>
            <Grid4 divided>
              {[["Q1", "104%"], ["Q2", "107%"], ["Q3", "109%"], ["Q4", "112%"]].map(([q, v]) => (
                <Col key={q} xs paddingY noGap itemsCenter>
                  <Text xs tertiary>{q}</Text>
                  <Text sm fontMedium>{v}</Text>
                </Col>
              ))}
            </Grid4>
          </Card>

          {/* The biggest changes */}
          <Card>
            <Text sm secondary>Biggest changes this month</Text>
            <Col noGap divided>
              {movers.map((m) => (
                <Row key={m.company} sm justifyBetween paddingY>
                  <Row sm minW0>
                    <Avatar xs src={face(m.avatar)} name={m.contact} />
                    <Text sm fontMedium truncate>{m.company}</Text>
                    <Text xs tertiary truncate>{m.note}</Text>
                  </Row>
                  <Text sm fontMedium success={m.up} danger={!m.up} whitespaceNowrap>{m.change}</Text>
                </Row>
              ))}
            </Col>
          </Card>
        </Grid3>

        {/* Several small numbers in one card */}
        <Card noPadding overflowHidden>
          <Grid4 divided className="max-tablet:grid-cols-2">
            {today.map((t) => (
              <Col key={t.label} lg padding noGap>
                <Text sm secondary>{t.label} today</Text>
                <Title tag="p" lg>{t.value}</Title>
                <Text xs tertiary>{t.note}</Text>
              </Col>
            ))}
          </Grid4>
        </Card>
      </Stack>
    </Col>
  );
}

function Grid2Legend() {
  return (
    <Col noGap divided>
      {plans.map((p) => (
        <Row key={p.name} xs paddingY justifyBetween>
          <Row sm>
            <svg width="10" height="10" aria-hidden="true"><rect width="10" height="10" rx="3" style={{ fill: tint(p.tone) }} /></svg>
            <Text sm>{p.name}</Text>
          </Row>
          <Text sm fontMedium>{p.share}%</Text>
        </Row>
      ))}
    </Col>
  );
}
