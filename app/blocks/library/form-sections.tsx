import { useState, type ReactNode } from "react";
import { Avatar, Badge, Breadcrumb, BreadcrumbItem, Button, Card, Checkbox, Col, Container, Field, Grid2, IconButton, Input, Label,
  PageTitle, Row, Section, SegmentedControl, SegmentedControlItem, Select, Text, Title } from "@vaneui/ui";

const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const CloseIcon = () => <Svg size={14}><path d="M6 6l12 12M18 6 6 18" /></Svg>;
const SavedIcon = () => <Svg size={14}><path d="m5 12 5 5 9-10" /></Svg>;

/** One part of the form: its title and a line about it beside a card with the fields */
function FormSection({ id, title, text, children }: { id: string; title: string; text: string; children: ReactNode }) {
  return (
    <Row tag="section" aria-labelledby={id} tabletStack itemsStart lg>
      <Col xs noShrink tabletWFull className="w-64">
        <Title id={id} tag="h2">{title}</Title>
        <Text sm secondary>{text}</Text>
      </Col>
      <Card flex1 minW0 tabletWFull>{children}</Card>
    </Row>
  );
}

const metrics = [
  { id: "mrr", label: "MRR and its movement", text: "New, expansion, contraction, churn" },
  { id: "nrr", label: "Net revenue retention", text: "Trailing twelve months" },
  { id: "cohorts", label: "Cohort retention", text: "By signup month, in revenue" },
  { id: "forecast", label: "Forecast", text: "Next two quarters, three scenarios" },
];

const initialPeople = [
  { file: "kenji-sato", name: "Kenji Sato", email: "kenji@fieldnote.app", role: "edit" },
  { file: "sofia-rossi", name: "Sofia Rossi", email: "sofia@fieldnote.app", role: "view" },
  { file: "omar-haddad", name: "Omar Haddad", email: "omar@fieldnote.app", role: "view" },
];

export function FormSections() {
  const [picked, setPicked] = useState(["mrr", "nrr", "cohorts"]);
  const [people, setPeople] = useState(initialPeople);
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Section>
      <Container itemsStretch>
        <Col tag="form" xl onSubmit={(e) => e.preventDefault()}>
          <Col sm>
            <Breadcrumb>
              <BreadcrumbItem href="/reports">Reports</BreadcrumbItem>
              <BreadcrumbItem>New report</BreadcrumbItem>
            </Breadcrumb>
            <Row sm flexWrap>
              <PageTitle>Board pack</PageTitle>
              <Badge>Draft</Badge>
            </Row>
            <Text secondary>A report Fieldnote builds and sends for you, on a schedule.</Text>
          </Col>

          <FormSection id="details-title" title="Details" text="The name and note show on the cover page of every copy.">
            <Field type="text" label="Report name" name="name" defaultValue="Board pack: revenue and retention" required />
            <Field textarea label="Note to readers" name="note" rows={3}
                   defaultValue="Numbers close on the last day of the month. Questions go to Ana in #finance."
                   description="Plain text, up to 500 characters." />
          </FormSection>

          <FormSection id="data-title" title="Data" text="Which numbers go in, and for which customers.">
            <Grid2>
              <Field select label="Source" name="source" defaultValue="stripe">
                <option value="stripe">Stripe, all accounts</option>
                <option value="chargebee">Chargebee</option>
              </Field>
              <Field select label="Customers" name="segment" defaultValue="paid">
                <option value="paid">Paying customers</option>
                <option value="business">Business plan and up</option>
                <option value="eu">Customers in Europe</option>
              </Field>
            </Grid2>
            <Col sm>
              <Text sm fontMedium id="metrics-label">Sections <Text tag="span" sm secondary>({picked.length} of {metrics.length})</Text></Text>
              <Grid2 sm role="group" aria-labelledby="metrics-label">
                {metrics.map((m) => (
                  <Card key={m.id} tag="label" sm row itemsStart cursorPointer strongBorder={picked.includes(m.id)}>
                    <Checkbox name="metrics" value={m.id} checked={picked.includes(m.id)} onChange={() => toggle(m.id)} />
                    <Col noGap minW0>
                      <Text sm fontMedium>{m.label}</Text>
                      <Text xs secondary>{m.text}</Text>
                    </Col>
                  </Card>
                ))}
              </Grid2>
            </Col>
          </FormSection>

          <FormSection id="schedule-title" title="Schedule" text="When the report runs. The numbers are always as of the day before.">
            <Col sm>
              <Text sm fontMedium id="frequency-label">Send it</Text>
              <SegmentedControl name="frequency" defaultValue="monthly" aria-labelledby="frequency-label">
                <SegmentedControlItem value="weekly">Weekly</SegmentedControlItem>
                <SegmentedControlItem value="monthly">Monthly</SegmentedControlItem>
                <SegmentedControlItem value="quarterly">Quarterly</SegmentedControlItem>
              </SegmentedControl>
            </Col>
            <Grid2>
              <Field select label="On" name="day" defaultValue="first-weekday">
                <option value="first-weekday">The first weekday of the month</option>
                <option value="first">The 1st of the month</option>
                <option value="last-weekday">The last weekday of the month</option>
              </Field>
              <Field type="time" label="At" name="time" defaultValue="08:00" endSection="Lisbon" />
            </Grid2>
          </FormSection>

          <FormSection id="sharing-title" title="Sharing" text="Everyone here gets the PDF by email and a link that stays up to date.">
            <Row sm>
              <Input type="email" aria-label="Add people by email" placeholder="name@company.com" />
              <Button type="button">Add</Button>
            </Row>
            <Col tag="ul" noGap aria-label="People who get the report">
              {people.map((p) => (
                <Row key={p.email} tag="li" paddingY borderT>
                  <Avatar sm src={face(p.file)} name={p.name} alt="" />
                  <Col noGap flex1 minW0>
                    <Text sm fontMedium truncate>{p.name}</Text>
                    <Text xs secondary truncate>{p.email}</Text>
                  </Col>
                  <Select xs autosize aria-label={`What ${p.name} can do`} defaultValue={p.role}>
                    <option value="view">Can view</option>
                    <option value="edit">Can edit</option>
                  </Select>
                  <IconButton type="button" xs ghost secondary aria-label={`Remove ${p.name}`}
                              onClick={() => setPeople((list) => list.filter((x) => x.email !== p.email))}><CloseIcon /></IconButton>
                </Row>
              ))}
            </Col>
            <Row borderT paddingY>
              <Label row itemsCenter>
                <Checkbox name="slack" defaultChecked />
                Also post it to #board in Slack
              </Label>
            </Row>
          </FormSection>

          {/* The save bar stays at the bottom of the screen while the form scrolls */}
          <Card sticky row justifyBetween itemsCenter shadow className="bottom-4">
            <Row xs mobileHide>
              <Text sm success><SavedIcon /></Text>
              <Text sm secondary>Draft saved 2 minutes ago</Text>
            </Row>
            <Row mobileWFull>
              <Button type="button" secondary flex1>Discard</Button>
              <Button type="submit" filled flex1>Create report</Button>
            </Row>
          </Card>
        </Col>
      </Container>
    </Section>
  );
}
