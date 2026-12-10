import { useState, type ReactNode } from "react";
import { Avatar, Badge, Button, Card, Col, Container, Field, Grid2, Grid3, PageTitle, Row, Section, SegmentedControl,
  SegmentedControlItem, Text, Title } from "@vaneui/ui";

// One accent hue: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const SURFACE = "var(--color-bg-raised, var(--color-bg-primary))";
const tint = (pct: number) => `color-mix(in oklab, ${ACCENT} ${pct}%, transparent)`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const PinIcon = () => <Svg size={14}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>;
const ClockIcon = () => <Svg size={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
const UploadIcon = () => <Svg size={14}><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></Svg>;

/** The banner of the profile card: a soft wash of the accent with a rising line */
function Cover() {
  return (
    <svg viewBox="0 0 320 88" preserveAspectRatio="none" className="w-full h-22 block" aria-hidden="true">
      <rect width="320" height="88" style={{ fill: tint(14) }} />
      <path d="M0 70 C40 66 60 52 96 56 S150 40 184 44 S250 20 320 14 V88 H0 Z" style={{ fill: tint(16) }} />
      <path d="M0 70 C40 66 60 52 96 56 S150 40 184 44 S250 20 320 14" fill="none" style={{ stroke: tint(70) }} strokeWidth="2" />
      {[60, 120, 180, 240].map((x) => <line key={x} x1={x} x2={x} y1="0" y2="88" style={{ stroke: tint(12) }} />)}
    </svg>
  );
}

const statuses = {
  available: { label: "Available", look: { success: true } },
  focusing: { label: "Focusing", look: { warning: true } },
  away: { label: "Out of office", look: { secondary: true } },
} as const;
type Status = keyof typeof statuses;

export function Profile() {
  const [p, setP] = useState({
    first: "Ana", last: "Diaz", title: "Revenue analyst", team: "Finance", location: "Lisbon, Portugal",
    bio: "I keep the MRR numbers honest. Ask me about cohorts, refunds and why March looks odd.",
  });
  const [status, setStatus] = useState<Status>("available");
  const set = (key: keyof typeof p) => (e: { target: { value: string } }) => setP((prev) => ({ ...prev, [key]: e.target.value }));
  const name = `${p.first} ${p.last}`.trim() || "Your name";

  return (
    <Section>
      <Container itemsStretch>
        <Col lg>
          <Col xs noGap>
            <PageTitle>Your profile</PageTitle>
            <Text secondary>Teammates see this next to your reports, comments and mentions.</Text>
          </Col>

          <Row itemsStart xl tabletStack>
            <Card tag="form" lg flex1 minW0 tabletWFull onSubmit={(e) => e.preventDefault()}>
              <Row lg>
                <Avatar xl src="/images/avatars/ana-diaz.svg" name={name} alt="" />
                <Col sm>
                  <Row sm flexWrap>
                    <Button type="button"><UploadIcon /> Upload a photo</Button>
                    <Button type="button" ghost danger>Remove</Button>
                  </Row>
                  <Text xs tertiary>PNG or JPG, at least 256 by 256 pixels.</Text>
                </Col>
              </Row>
              <Grid2>
                <Field type="text" label="First name" name="firstName" autoComplete="given-name" value={p.first} onChange={set("first")} />
                <Field type="text" label="Last name" name="lastName" autoComplete="family-name" value={p.last} onChange={set("last")} />
                <Field type="text" label="Job title" name="title" autoComplete="organization-title" value={p.title} onChange={set("title")} />
                <Field select label="Team" name="team" value={p.team} onChange={set("team")}>
                  <option>Finance</option>
                  <option>Sales</option>
                  <option>Customer success</option>
                  <option>Product</option>
                </Field>
              </Grid2>
              <Field type="text" label="Location" name="location" startSection={<PinIcon />} value={p.location} onChange={set("location")}
                     description="Your local time shows on your profile, so people know when to expect a reply." />
              <Field textarea label="About you" name="bio" rows={3} value={p.bio} onChange={set("bio")} maxLength={160}
                     description={`${p.bio.length} of 160 characters`} />
              <Col sm>
                <Text sm fontMedium id="status-label">Status</Text>
                <SegmentedControl name="status" value={status} onChange={(e) => setStatus(e.target.value as Status)} aria-labelledby="status-label">
                  {(Object.keys(statuses) as Status[]).map((s) => (
                    <SegmentedControlItem key={s} value={s}>{statuses[s].label}</SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </Col>
              <Row justifyEnd mobileStack itemsStretch>
                <Button type="button" secondary mobileWFull>Cancel</Button>
                <Button type="submit" filled mobileWFull>Save profile</Button>
              </Row>
            </Card>

            {/* The live preview: the card teammates see, built from the fields as you type */}
            <Col sm sticky tabletWFull className="w-80 max-tablet:max-w-sm">
              <Text xs fontMedium secondary uppercase>Preview</Text>
              <Card tag="article" aria-label="Profile preview" noPadding noGap overflowHidden>
                <Cover />
                <Col padding>
                  <Row justifyBetween itemsEnd className="-mt-12">
                    <Avatar xl src="/images/avatars/ana-diaz.svg" name={name} alt=""
                            style={{ boxShadow: `0 0 0 4px ${SURFACE}` }} />
                    <Badge dot {...statuses[status].look}>{statuses[status].label}</Badge>
                  </Row>
                  <Col xs noGap>
                    <Title tag="h2" lg>{name}</Title>
                    <Text sm secondary>{[p.title, p.team].filter(Boolean).join(", ")}</Text>
                  </Col>
                  <Row sm flexWrap>
                    {p.location && <Row xs><Text tag="span" xs tertiary><PinIcon /></Text><Text xs secondary>{p.location}</Text></Row>}
                    <Row xs><Text tag="span" xs tertiary><ClockIcon /></Text><Text xs secondary tabularNums>4:12 PM local time</Text></Row>
                  </Row>
                  {p.bio && <Text sm>{p.bio}</Text>}
                  <Grid3 divided className="max-tablet:grid-cols-3">
                    {[["18", "Reports"], ["6", "Dashboards"], ["142", "Comments"]].map(([n, label]) => (
                      <Col key={label} noGap itemsCenter paddingY>
                        <Text lg fontSemibold tabularNums>{n}</Text>
                        <Text xs secondary>{label}</Text>
                      </Col>
                    ))}
                  </Grid3>
                  <Grid2 sm className="max-mobile:grid-cols-2">
                    <Button type="button" filled wFull>Message</Button>
                    <Button type="button" wFull>View reports</Button>
                  </Grid2>
                </Col>
              </Card>
            </Col>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
