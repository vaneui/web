import { Badge, Button, Col, Container, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { Svg } from "./_shared";

const RssIcon = () => <Svg size={14}><path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14M6 19h.01" /></Svg>;

type Kind = "New" | "Improved" | "Fixed";
const look: Record<Kind, { accent?: boolean; success?: boolean; secondary?: boolean }> = {
  New: { accent: true }, Improved: { success: true }, Fixed: { secondary: true },
};

const releases: { date: string; iso: string; version: string; title: string; text: string; changes: [Kind, string][] }[] = [
  {
    date: "Dec 2, 2026", iso: "2026-12-02", version: "4.12", title: "Forecasts with a range",
    text: "Next quarter's MRR from today's data, drawn as a likely value with a band around it. The band narrows as the quarter goes on.",
    changes: [["New", "Forecasts for the next four quarters on Growth and Scale"], ["New", "A forecast line on the MRR chart"], ["Fixed", "Annual plans paid monthly counted twice in March"]],
  },
  {
    date: "Nov 18, 2026", iso: "2026-11-18", version: "4.11", title: "Alerts in Microsoft Teams",
    text: "Churn alerts and the Monday digest can now go to a Teams channel as well as to Slack and email.",
    changes: [["New", "Teams channels as an alert destination"], ["Improved", "Each alert says which signal fired: seats, logins or payments"]],
  },
  {
    date: "Nov 4, 2026", iso: "2026-11-04", version: "4.10", title: "Cohorts by plan and by country",
    text: "Split any cohort chart by the plan customers started on or the country they pay from, and compare two splits side by side.",
    changes: [["New", "Plan and country splits on cohort charts"], ["Improved", "Cohort charts load in under a second with 50,000 accounts"]],
  },
  {
    date: "Oct 21, 2026", iso: "2026-10-21", version: "4.9", title: "A faster first sync",
    text: "Connecting billing now rebuilds a year of history in about four minutes, down from twenty.",
    changes: [["Improved", "First sync about five times faster"], ["Fixed", "Refunds issued in another currency than the invoice"], ["Fixed", "Trial accounts counted as churned when the trial ended on a weekend"]],
  },
];

/** A product changelog: each release with its date and version on the side, a summary and its changes by kind */
export function Changelog({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl className="max-w-4xl">
          <Row justifyBetween itemsEnd flexWrap>
            <Col>
              <SectionTitle tag={titleTag} xl>What changed in Fieldnote</SectionTitle>
              <Text lg secondary>New features and fixes, every other Wednesday.</Text>
            </Col>
            <Button href="/changelog/rss.xml" secondary><RssIcon /> Subscribe</Button>
          </Row>

          <Col noGap divided>
            {releases.map((r) => (
              <Row key={r.version} tag="article" xl tabletStack itemsStart paddingY>
                <Col xs noGap noShrink className="w-40">
                  <Text sm fontMedium><time dateTime={r.iso}>{r.date}</time></Text>
                  <Text sm tertiary tabularNums>Version {r.version}</Text>
                </Col>
                <Col flex1 minW0>
                  <Col xs noGap>
                    <Title tag="h3" lg>{r.title}</Title>
                    <Text secondary>{r.text}</Text>
                  </Col>
                  <Col sm tag="ul" aria-label={`Changes in ${r.version}`}>
                    {r.changes.map(([kind, change]) => (
                      <Row key={change} tag="li" sm itemsStart>
                        <Badge {...look[kind]} noShrink className="w-20 justify-center">{kind}</Badge>
                        <Text sm>{change}</Text>
                      </Row>
                    ))}
                  </Col>
                </Col>
              </Row>
            ))}
          </Col>
        </Col>
      </Container>
    </Section>
  );
}
