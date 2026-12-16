import { useState } from "react";
import { Badge, Button, Card, Checkbox, Col, IconButton, Label, Progress, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Svg } from "./_shared";

const DismissIcon = () => <Svg><path d="M6 6l12 12M18 6 6 18" /></Svg>;
const ArrowIcon = () => <Svg size={14}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;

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

/** The setup guide: progress, the tasks with checkboxes, and the next task opened with its button. */
export function SetupChecklist({ onDismiss, ...props }: { onDismiss?: () => void } & CardProps) {
  const [done, setDone] = useState<string[]>(["stripe", "team"]);
  // On its own the card hides itself; on a page, the page decides (onDismiss)
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  const dismiss = onDismiss ?? (() => setDismissed(true));

  const toggle = (id: string) => setDone((d) => (d.includes(id) ? d.filter((x) => x !== id) : [...d, id]));
  const next = tasks.find((t) => !done.includes(t.id));
  const minutesLeft = tasks.filter((t) => !done.includes(t.id)).reduce((sum, t) => sum + t.minutes, 0);

  return (
    <Card tag="section" aria-labelledby="setup-title" lg {...props}>
      <Row justifyBetween itemsStart>
        <Col xs>
          <Text sm fontMedium accent>Getting started</Text>
          <Title id="setup-title" tag="h2" lg>Set up Fieldnote</Title>
          <Text sm secondary tabularNums>
            {done.length} of {tasks.length} done{minutesLeft > 0 ? `, about ${minutesLeft} minutes left` : ". You are all set."}
          </Text>
        </Col>
        <IconButton ghost secondary aria-label="Dismiss the setup guide" onClick={dismiss}><DismissIcon /></IconButton>
      </Row>
      <Progress sm accent value={done.length} max={tasks.length} aria-label="Setup progress" />

      <Col tag="ol" noGap>
        {tasks.map((t) => {
          const isDone = done.includes(t.id);
          const isNext = t === next;
          return (
            <Row key={t.id} tag="li" sm itemsStart paddingY borderT>
              {/* A column one title line tall centres the checkbox on the first line */}
              <Col justifyCenter noShrink className="h-6">
                <Checkbox id={`task-${t.id}`} checked={isDone} onChange={() => toggle(t.id)} />
              </Col>
              <Col sm flex1 minW0>
                <Row justifyBetween>
                  <Label md htmlFor={`task-${t.id}`}>
                    <Text tag="span" fontMedium secondary={isDone} lineThrough={isDone}>{t.title}</Text>
                  </Label>
                  {isDone
                    ? <Badge success>Done</Badge>
                    : !isNext && <Text xs tertiary whitespaceNowrap tabularNums>{t.minutes} min</Text>}
                </Row>
                {isNext && <Text sm secondary>{t.text}</Text>}
                {isNext && (
                  <Row sm flexWrap>
                    <Button href={t.href} filled whitespaceNormal>{t.action} <ArrowIcon /></Button>
                    <Text xs tertiary>About {t.minutes} min</Text>
                  </Row>
                )}
              </Col>
            </Row>
          );
        })}
      </Col>
    </Card>
  );
}
