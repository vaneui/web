import { useState } from "react";
import { Breadcrumb, BreadcrumbItem, Button, Card, Col, Container, Link, List, ListItem, NavLink, PageTitle, Row, Section, Text, Title } from "@vaneui/ui";
import { Svg } from "./_shared";

const DownloadIcon = () => <Svg size={14}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg>;

const documents = [
  { href: "/legal/terms", label: "Terms of service" },
  { href: "/legal/privacy", label: "Privacy policy" },
  { href: "/legal/dpa", label: "Data processing" },
  { href: "/legal/subprocessors", label: "Subprocessors" },
];

const summary = [
  "Your billing data stays yours. We read it to build your reports and never sell it or train models on it.",
  "You can cancel at any time and export everything for 30 days after.",
  "We give 30 days' notice by email before any change to these terms.",
];

const sections = [
  {
    id: "account",
    title: "Your account",
    text: [
      "You need an account to use Fieldnote. The person who creates it accepts these terms for their company and becomes its first owner.",
      "Owners invite people, set their roles and remove them. Keep your password to yourself and turn on two-step sign-in for every owner.",
    ],
  },
  {
    id: "data",
    title: "Your billing data",
    text: [
      "When you connect a billing system, Fieldnote reads your customers, plans, invoices and payments to build your reports. That data belongs to you.",
      "We process it only to run the service, as the data processing agreement describes. We do not sell it, show it to other customers or use it to train models.",
    ],
  },
  {
    id: "use",
    title: "Acceptable use",
    text: [
      "Use Fieldnote for your own company's revenue. Do not resell access, probe the service for weaknesses without our written permission, or connect data you have no right to share.",
    ],
  },
  {
    id: "fees",
    title: "Fees and payment",
    text: [
      "Plans are billed monthly or yearly in advance, at the price on your order. Prices exclude tax, which we add where the law requires it.",
      "If a payment fails, we email the owners and retry for 14 days before we pause the account. Nothing is deleted while it is paused.",
    ],
  },
  {
    id: "availability",
    title: "Availability and support",
    text: [
      "We aim for 99.9% uptime each month and post every incident on the status page. Growth and Enterprise plans get the credits listed in the service level agreement when we miss it.",
    ],
  },
  {
    id: "ending",
    title: "Ending the agreement",
    text: [
      "You can cancel from the billing page at any time; the plan runs until the end of the period you paid for. We can end the agreement if you break these terms and do not fix it within 30 days of our notice.",
      "After the end you have 30 days to export your reports and data. Then we delete it from our systems within 60 days, backups included.",
    ],
  },
  {
    id: "liability",
    title: "Liability",
    text: [
      "Fieldnote shows numbers to support your decisions, not to replace your accountants. Each side's liability is capped at the fees paid in the 12 months before the claim, except where the law does not allow a cap.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    text: [
      "We email the owners 30 days before a change takes effect and keep every earlier version in the archive. If you do not agree with a change, you can cancel before it applies.",
    ],
  },
];

/** A legal document: tabs for the other documents, the short version on top, and numbered sections with a sticky table of contents */
export function LegalDoc() {
  const [current, setCurrent] = useState(sections[0].id);

  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col lg>
            <Breadcrumb>
              <BreadcrumbItem href="/">Home</BreadcrumbItem>
              <BreadcrumbItem href="/legal">Legal</BreadcrumbItem>
              <BreadcrumbItem>Terms of service</BreadcrumbItem>
            </Breadcrumb>
            <Row justifyBetween itemsEnd flexWrap>
              <Col>
                <PageTitle lg>Terms of service</PageTitle>
                <Text secondary>
                  Updated <time dateTime="2026-12-01">1 December 2026</time>. This version applies from 1 January 2027.
                </Text>
              </Col>
              <Button href="/legal/terms.pdf" secondary noShrink><DownloadIcon /> Download PDF</Button>
            </Row>
            <Row tag="nav" aria-label="Legal documents" noGap borderB className="overflow-x-auto">
              {documents.map((d, i) => (
                <NavLink key={d.href} href={d.href} indicatorBottom ghost sharp wFit whitespaceNowrap
                         active={i === 0} secondary={i !== 0}>{d.label}</NavLink>
              ))}
            </Row>
          </Col>

          <Row xl itemsStart tabletStack>
            <Col tag="nav" aria-label="On this page" sm sticky noShrink className="top-6 w-60 max-tablet:static max-tablet:w-full">
              <Text xs secondary uppercase fontSemibold>On this page</Text>
              <Col tag="ol" noGap tabularNums>
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <NavLink href={`#${s.id}`} indicatorStart ghost sharp
                             active={current === s.id} secondary={current !== s.id} onClick={() => setCurrent(s.id)}>
                      {i + 1}. {s.title}
                    </NavLink>
                  </li>
                ))}
              </Col>
            </Col>

            <Col xl flex1 minW0 className="max-w-2xl max-tablet:max-w-none">
              <Card secondary>
                <Title tag="h2" primary>The short version</Title>
                <List primary>
                  {summary.map((s) => <ListItem key={s}>{s}</ListItem>)}
                </List>
                <Text sm secondary>This summary helps you read the terms. The sections below are what apply.</Text>
              </Card>

              {sections.map((s, i) => (
                <Col key={s.id} tag="section" id={s.id} aria-labelledby={`${s.id}-title`} className="scroll-mt-6">
                  <Title id={`${s.id}-title`} tag="h2" lg tabularNums>{i + 1}. {s.title}</Title>
                  {s.text.map((p) => <Text key={p}>{p}</Text>)}
                </Col>
              ))}

              <Text sm secondary>
                Questions about these terms? Write to <Link href="mailto:legal@fieldnote.app">legal@fieldnote.app</Link> and
                a person on our legal team answers within two working days.
              </Text>
            </Col>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
