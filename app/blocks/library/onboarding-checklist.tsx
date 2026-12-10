import { useState, type ReactNode } from "react";
import { Avatar, Badge, Button, Card, Checkbox, Col, Container, IconButton, Img, Label, Progress, Row, Section, Text, Title } from "@vaneui/ui";

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const CloseIcon = () => <Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>;
const ArrowIcon = () => <Svg size={14}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;
const CalendarIcon = () => <Svg size={14}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>;
const PlayIcon = () => <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" /></svg>;

const tasks = [
  { id: "stripe", title: "Connect Stripe", minutes: 2, action: "Connect Stripe", href: "/integrations/stripe",
    text: "Import subscriptions, invoices and refunds. Fieldnote reads your history back to the first invoice." },
  { id: "team", title: "Invite your team", minutes: 1, action: "Invite people", href: "/team",
    text: "Finance, sales and customer success each get the views they need." },
  { id: "currency", title: "Set your currency and fiscal year", minutes: 1, action: "Open workspace settings", href: "/settings/workspace",
    text: "So every report rolls up the way your board reads it." },
  { id: "report", title: "Save your first report", minutes: 3, action: "Start from the MRR template", href: "/reports/new?template=mrr",
    text: "Pick a template, filter it to your plans and pin it to the home page." },
  { id: "slack", title: "Get alerts in Slack", minutes: 1, action: "Connect Slack", href: "/integrations/slack",
    text: "Hear about failed payments, big upgrades and cancellations as they happen." },
  { id: "digest", title: "Turn on the Monday digest", minutes: 1, action: "Turn on the digest", href: "/settings/notifications",
    text: "One email with last week's numbers for everyone on the team." },
];

const TOUR_ALT = "The Fieldnote revenue dashboard, the first screen of the product tour";

export function OnboardingChecklist() {
  const [done, setDone] = useState<string[]>(["stripe", "team"]);
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  const next = tasks.find((t) => !done.includes(t.id));
  const minutesLeft = tasks.filter((t) => !done.includes(t.id)).reduce((sum, t) => sum + t.minutes, 0);

  return (
    <Section>
      <Container itemsStretch>
        <Row itemsStart lg tabletStack>
          <Card tag="section" aria-labelledby="setup-title" lg flex1 minW0 tabletWFull>
            <Row justifyBetween itemsStart>
              <Col xs>
                <Text sm fontMedium accent>Getting started</Text>
                <Title id="setup-title" tag="h2" lg>Set up Fieldnote</Title>
                <Text sm secondary className="tabular-nums">
                  {done.length} of {tasks.length} done{minutesLeft > 0 ? `, about ${minutesLeft} minutes left` : ". You are all set."}
                </Text>
              </Col>
              <IconButton ghost secondary aria-label="Dismiss the setup guide" onClick={() => setDismissed(true)}><CloseIcon /></IconButton>
            </Row>
            <Progress sm accent value={done.length} max={tasks.length} aria-label="Setup progress" />

            <Col tag="ol" noGap>
              {tasks.map((t) => {
                const isDone = done.includes(t.id);
                const isNext = t === next;
                return (
                  <Row key={t.id} tag="li" itemsStart paddingY borderT>
                    <Row sm itemsStart flex1 minW0>
                      <Checkbox id={`task-${t.id}`} checked={isDone} onChange={() => toggle(t.id)} />
                      <Col sm flex1 minW0>
                        <Label md htmlFor={`task-${t.id}`}>
                          <Text tag="span" fontMedium secondary={isDone} lineThrough={isDone}>{t.title}</Text>
                        </Label>
                        {isNext && <Text sm secondary>{t.text}</Text>}
                        {isNext && (
                          <Row sm flexWrap>
                            <Button href={t.href} filled>{t.action} <ArrowIcon /></Button>
                            <Text xs tertiary>About {t.minutes} min</Text>
                          </Row>
                        )}
                      </Col>
                    </Row>
                    {isDone
                      ? <Badge success>Done</Badge>
                      : !isNext && <Text xs tertiary whitespaceNowrap className="tabular-nums">{t.minutes} min</Text>}
                  </Row>
                );
              })}
            </Col>
          </Card>

          <Col tabletWFull className="w-80">
            {/* A person to talk to */}
            <Card>
              <Row>
                <Avatar src="/images/avatars/sofia-rossi.svg" name="Sofia Rossi" />
                <Col noGap minW0>
                  <Text sm fontSemibold>Sofia Rossi</Text>
                  <Text sm secondary>Customer success</Text>
                </Col>
              </Row>
              <Text sm>Want a hand? Book 20 minutes and we set up your first board report together.</Text>
              <Button href="/book-setup-call" wFull><CalendarIcon /> Book a call</Button>
            </Card>

            {/* The product tour: a still of the dashboard with a play button */}
            <Card href="/tour" noPadding overflowHidden>
              <Col relative noGap>
                <Img src="/images/blocks/fieldnote-dashboard-light.webp" width={1920} height={1200} wFull sharp alt={TOUR_ALT} className="dark:hidden" />
                <Img src="/images/blocks/fieldnote-dashboard-dark.webp" width={1920} height={1200} wFull sharp alt={TOUR_ALT} className="hidden dark:block" />
                <Row absolute itemsCenter justifyCenter className="inset-0">
                  <Col primary filled pill shadow itemsCenter justifyCenter className="size-12"><PlayIcon /></Col>
                </Row>
              </Col>
              <Col xs noGap padding>
                <Text sm fontSemibold>Watch the 3-minute tour</Text>
                <Text sm secondary>From connecting Stripe to your first board report.</Text>
              </Col>
            </Card>
          </Col>
        </Row>
      </Container>
    </Section>
  );
}
