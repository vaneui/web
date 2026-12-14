import { Avatar, Badge, Button, Card, Col, Grid2, Grid3, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { SURFACE, Svg, face, tint } from "./_shared";

export const PinIcon = () => <Svg size={14}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>;
const ClockIcon = () => <Svg size={14}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;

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

export const statuses = {
  available: { label: "Available", look: { success: true } },
  focusing: { label: "Focusing", look: { warning: true } },
  away: { label: "Out of office", look: { secondary: true } },
} as const;
export type Status = keyof typeof statuses;

type Person = { name?: string; jobTitle?: string; team?: string; location?: string; bio?: string; status?: Status };

/** A teammate's card: cover, photo and status, role, place and local time, a short bio, counts and actions */
export function ProfileCard({
  name = "Ana Diaz", jobTitle = "Revenue analyst", team = "Finance", location = "Lisbon, Portugal",
  bio = "I keep the MRR numbers honest. Ask me about cohorts, refunds and why March looks odd.", status = "available", ...props
}: Person & CardProps) {
  return (
    <Card tag="article" noPadding noGap overflowHidden {...props}>
      {/* The status sits on the cover's bottom edge, centred on it, at the body's inset */}
      <Col noGap relative>
        <Cover />
        <Row paddingX justifyEnd pointerEventsNone className="absolute inset-x-0 bottom-0 translate-y-1/2">
          <Badge dot {...statuses[status].look}>{statuses[status].label}</Badge>
        </Row>
      </Col>
      <Col padding>
        <Row className="-mt-12">
          <Avatar xl src={face("ana-diaz")} name={name} alt=""
                  style={{ boxShadow: `0 0 0 4px ${SURFACE}` }} />
        </Row>
        <Col xs noGap>
          <Title tag="h2" lg>{name}</Title>
          <Text sm secondary>{[jobTitle, team].filter(Boolean).join(", ")}</Text>
        </Col>
        <Row sm flexWrap>
          {location && <Row xs><Text tag="span" xs tertiary><PinIcon /></Text><Text xs secondary>{location}</Text></Row>}
          <Row xs><Text tag="span" xs tertiary><ClockIcon /></Text><Text xs secondary tabularNums>4:12 PM local time</Text></Row>
        </Row>
        {bio && <Text sm>{bio}</Text>}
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
  );
}
