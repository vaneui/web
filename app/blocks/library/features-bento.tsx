import type { ReactNode } from "react";
import { Avatar, AvatarGroup, Badge, Card, Col, Container, Grid3, Progress, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";

// One accent hue for every picture: the library's accent fill, or your --seed-accent.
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

/** MRR movements for the month: new and expansion add, contraction and churn take away */
function Waterfall() {
  const steps = [
    { label: "Start", value: 98.2, base: 0, kind: "total" },
    { label: "New", value: 8.4, base: 98.2, kind: "up" },
    { label: "Upsell", value: 4.2, base: 106.6, kind: "up" },
    // The soft hyphen lets a phone break the label as "Down-" / "sell" rather than "Downs" / "ell"
    { label: "Down\u00adsell", value: 1.8, base: 109, kind: "down" },
    { label: "Churn", value: 2.3, base: 106.7, kind: "down" },
    { label: "End", value: 104.4, base: 0, kind: "total" },
  ];
  const W = 560, H = 170, min = 90, max = 112, bw = 56, gap = (W - bw * steps.length) / (steps.length - 1);
  const y = (v: number) => H * (1 - (v - min) / (max - min));
  return (
    <Col xs>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
        {steps.map((s, i) => {
          const top = s.kind === "total" ? s.value : s.kind === "up" ? s.base + s.value : s.base;
          const bottom = s.kind === "total" ? min : s.kind === "up" ? s.base : s.base - s.value;
          return (
            <rect key={s.label} x={i * (bw + gap)} y={y(top)} width={bw} height={Math.max(2, y(bottom) - y(top))} rx="5"
                  style={{ fill: s.kind === "down" ? "var(--color-text-danger)" : s.kind === "up" ? tint(55) : ACCENT }}
                  fillOpacity={s.kind === "down" ? 0.75 : 1} />
          );
        })}
      </svg>
      <Row noGap itemsStart>
        {steps.map((s) => <Col key={s.label} flex1 itemsCenter><Text xs tertiary textCenter>{s.label}</Text></Col>)}
      </Row>
    </Col>
  );
}

const alerts = [
  { company: "Brightwave", person: "jonas-lindqvist", owner: "Jonas Lindqvist", text: "Seats used down 41%", badge: <Badge danger dot>High risk</Badge> },
  { company: "Kettle & Co", person: "ravi-menon", owner: "Ravi Menon", text: "Card declined twice", badge: <Badge warning dot>Payment</Badge> },
  { company: "Lumen Studio", person: "hannah-weiss", owner: "Hannah Weiss", text: "No logins in 21 days", badge: <Badge warning dot>Watch</Badge> },
];

/** Share of each month's new customers still paying, month by month */
const cohorts = [
  [100, 92, 88, 85, 83, 81],
  [100, 94, 90, 87, 85],
  [100, 91, 86, 84],
  [100, 95, 92],
  [100, 93],
];

function CohortGrid() {
  return (
    <Col xs tabularNums>
      <Text xs secondary>Percent still paying, by the month they joined</Text>
      {cohorts.map((row, r) => (
        <Row key={r} xs wFull>
          <Text xs tertiary className="w-8">{["Jun", "Jul", "Aug", "Sep", "Oct"][r]}</Text>
          <Row xs flex1>
            {Array.from({ length: 6 }, (_, c) => (
              <Col key={c} xs flex1 itemsCenter justifyCenter rounded className="h-7"
                   style={{ background: row[c] ? tint(Math.round((row[c] - 72) * 2.4)) : "transparent" }}>
                {row[c] ? <Text xs whitespaceNowrap>{row[c]}</Text> : null}
              </Col>
            ))}
          </Row>
        </Row>
      ))}
    </Col>
  );
}

const segments = [
  { name: "Enterprise", value: "$48.1k", share: 46 },
  { name: "Business", value: "$32.4k", share: 31 },
  { name: "Pro", value: "$17.8k", share: 17 },
  { name: "Starter", value: "$6.1k", share: 6 },
];

function Forecast() {
  const W = 260, H = 120;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" aria-hidden="true">
      <path d="M150 52 C180 44 215 30 260 14 L260 58 C215 66 180 70 150 64 Z" style={{ fill: tint(18) }} />
      <path d="M0 98 C30 92 55 90 80 80 S125 64 150 58" fill="none" style={{ stroke: ACCENT }} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M150 58 C180 54 215 46 260 36" fill="none" style={{ stroke: ACCENT }} strokeWidth="2.5" strokeLinecap="round" strokeDasharray="5 5" />
      <line x1="150" x2="150" y1="8" y2={H} stroke="currentColor" strokeOpacity="0.25" strokeDasharray="3 3" />
      <circle cx="150" cy="58" r="4.5" style={{ fill: ACCENT }} />
    </svg>
  );
}

const readers = [
  { file: "ana-diaz", name: "Ana Diaz" },
  { file: "maya-okafor", name: "Maya Okafor" },
  { file: "kenji-sato", name: "Kenji Sato" },
  { file: "lucia-fernandez", name: "Lucía Fernández" },
];

const sources = [
  { name: "Billing", icon: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 15h2" /></> },
  { name: "CRM", icon: <><circle cx="9" cy="8" r="4" /><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4a4 4 0 0 1 0 8" /></> },
  { name: "Warehouse", icon: <><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></> },
  { name: "Team chat", icon: <path d="M4 5h16v11H9l-5 4z" /> },
  { name: "Sheets", icon: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M3 15h18M9 3v18" /></> },
  { name: "Webhooks", icon: <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /> },
];

function Tile({ title, text, children, wide = false }: { title: string; text: string; children: ReactNode; wide?: boolean }) {
  return (
    <Card lg justifyBetween className={wide ? "col-span-2 max-mobile:col-span-1" : undefined}>
      <Col justifyCenter flex1>{children}</Col>
      <Col xs>
        <Title>{title}</Title>
        <Text secondary>{text}</Text>
      </Col>
    </Card>
  );
}

export function FeaturesBento() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col className="max-w-2xl">
            <SectionTitle xl>Your revenue, explained line by line</SectionTitle>
            <Text lg secondary>Each tile below is a screen in Fieldnote, drawn with the same components you get in this block.</Text>
          </Col>

          <Grid3>
            <Tile wide title="Where this month's revenue came from" text="New business, upgrades, downgrades and churn, in one chart that adds up to your MRR.">
              <Row justifyBetween itemsEnd>
                <Col noGap>
                  <Text sm secondary>MRR, November</Text>
                  <Text xl fontSemibold tabularNums>$104,400</Text>
                </Col>
                <Badge success>+6.3% this month</Badge>
              </Row>
              <Waterfall />
            </Tile>

            <Tile title="Churn alerts" text="Accounts that look like they are leaving, with the reason and who owns them.">
              <Col noGap divided>
                {alerts.map((a) => (
                  <Row key={a.company} sm paddingY>
                    <Avatar sm src={face(a.person)} name={a.owner} />
                    <Col noGap flex1 minW0>
                      <Text sm fontMedium truncate>{a.company}</Text>
                      <Text xs secondary truncate>{a.text}</Text>
                    </Col>
                    {a.badge}
                  </Row>
                ))}
              </Col>
            </Tile>

            <Tile title="Cohorts" text="How each month's new customers keep paying, without a spreadsheet.">
              <CohortGrid />
            </Tile>

            <Tile title="Forecasts" text="Next quarter from renewals and pipeline, as a range rather than a guess.">
              <Row justifyBetween itemsEnd>
                <Col noGap>
                  <Text sm secondary>Q1 2027</Text>
                  <Text xl fontSemibold tabularNums>$331k&ndash;$352k</Text>
                </Col>
                <Badge accent>82% likely</Badge>
              </Row>
              <Forecast />
            </Tile>

            <Tile title="Connects in ten minutes" text="Read-only access to the tools you already pay for. Nothing to install.">
              <Grid3 sm noCollapse>
                {sources.map((s) => (
                  <Col key={s.name} xs itemsCenter>
                    <Card sm itemsCenter justifyCenter><Text tag="span" accent inheritSize><Svg size={20}>{s.icon}</Svg></Text></Card>
                    <Text xs secondary textCenter whitespaceNowrap>{s.name}</Text>
                  </Col>
                ))}
              </Grid3>
            </Tile>

            <Tile title="Any number, any segment" text="Split revenue by plan, country, size or signup month in two clicks.">
              <Col sm tabularNums>
                {segments.map((g) => (
                  <Col key={g.name} xs>
                    <Row justifyBetween>
                      <Text sm>{g.name}</Text>
                      <Text sm fontMedium>{g.value}</Text>
                    </Row>
                    <Progress accent sm value={g.share} max={50} aria-label={`${g.name}, ${g.share}% of revenue`} />
                  </Col>
                ))}
              </Col>
            </Tile>

            <Tile wide title="One report your whole board reads" text="The monthly pack, shared as a link with comments, ready on the first of the month.">
              <Card sm secondary>
                <Row justifyBetween flexWrap>
                  <Col noGap>
                    <Text sm fontMedium>November board pack</Text>
                    <Text xs secondary>12 charts · shared with 6 people</Text>
                  </Col>
                  <AvatarGroup sm aria-label="Shared with">
                    {readers.map((r) => <Avatar key={r.file} src={face(r.file)} name={r.name} />)}
                  </AvatarGroup>
                </Row>
                <Row sm itemsStart>
                  <Avatar xs src={face("kenji-sato")} name="Kenji Sato" />
                  <Text sm secondary>
                    <Text tag="span" sm fontMedium>Kenji:</Text> Net retention is up 3 points. Is that the Enterprise price change?
                  </Text>
                </Row>
              </Card>
            </Tile>
          </Grid3>
        </Col>
      </Container>
    </Section>
  );
}
