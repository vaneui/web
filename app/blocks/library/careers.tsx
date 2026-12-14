import { useState } from "react";
import { Badge, Card, Chip, Col, Container, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { Svg } from "./_shared";

const PinIcon = () => <Svg size={14}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></Svg>;
const ArrowIcon = () => <Svg size={14}><path d="M5 12h14M13 6l6 6-6 6" /></Svg>;

const roles = [
  { team: "Engineering", title: "Senior backend engineer, billing sync", place: "Lisbon or remote in the EU", type: "Full time", pay: "€75k to €95k", isNew: true },
  { team: "Engineering", title: "Frontend engineer, charts", place: "Porto or remote in the EU", type: "Full time", pay: "€60k to €80k" },
  { team: "Engineering", title: "Data engineer", place: "Lisbon", type: "Full time", pay: "€65k to €85k" },
  { team: "Engineering", title: "Site reliability engineer", place: "Remote in the EU", type: "Full time", pay: "€70k to €90k" },
  { team: "Customer success", title: "Customer success manager, enterprise", place: "Lisbon", type: "Full time", pay: "€55k to €70k", isNew: true },
  { team: "Customer success", title: "Support engineer", place: "Porto, 3 days in the office", type: "Full time", pay: "€42k to €52k" },
  { team: "Sales", title: "Account executive, mid-market", place: "Lisbon", type: "Full time", pay: "€60k base, €110k on target" },
  { team: "Design", title: "Product designer, reports", place: "Porto or remote in the EU", type: "Full time", pay: "€55k to €72k" },
  { team: "Finance", title: "Revenue operations analyst", place: "Lisbon", type: "Part time, 4 days", pay: "€40k to €48k" },
];

const teams = ["All", ...Array.from(new Set(roles.map((r) => r.team)))];

/** Open roles grouped by team, with a team filter, the place, pay range and a link to each role */
export function Careers() {
  const [team, setTeam] = useState("All");
  const groups = teams.slice(1).filter((t) => team === "All" || t === team);

  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col>
            <SectionTitle xl className="text-balance">Open roles</SectionTitle>
            <Text lg secondary className="max-w-2xl">
              Every role lists its pay range. Interviews take three conversations and one paid task, and you hear back within a week.
            </Text>
          </Col>

          <Row sm flexWrap role="group" aria-label="Team">
            {teams.map((t) => {
              const count = t === "All" ? roles.length : roles.filter((r) => r.team === t).length;
              return (
                <Chip key={t} tag="button" type="button" cursorPointer focusVisible primary={team === t} filled={team === t}
                      aria-pressed={team === t} onClick={() => setTeam(t)}>
                  {t} <Text tag="span" xs secondary={team !== t} tabularNums>{count}</Text>
                </Chip>
              );
            })}
          </Row>

          <Col lg>
            {groups.map((g) => (
              <Card key={g} tag="section" aria-label={g} noPadding noGap>
                <Row padding justifyBetween borderB>
                  <Title tag="h3">{g}</Title>
                  <Text sm secondary tabularNums>{roles.filter((r) => r.team === g).length} open</Text>
                </Row>
                <Col tag="ul" noGap divided>
                  {roles.filter((r) => r.team === g).map((r) => (
                    <Row key={r.title} tag="li" padding justifyBetween mobileStack itemsStretch>
                      <Col xs noGap minW0>
                        <Row sm flexWrap>
                          <Text fontMedium><Link href={`/careers/${r.title.toLowerCase().replace(/[^a-z]+/g, "-")}`} primary noUnderline>{r.title}</Link></Text>
                          {r.isNew && <Badge accent>New</Badge>}
                        </Row>
                        <Row sm flexWrap>
                          <Row xs><Text tag="span" tertiary><PinIcon /></Text><Text sm secondary>{r.place}</Text></Row>
                          <Text sm secondary>{r.type}</Text>
                        </Row>
                      </Col>
                      <Row sm noShrink justifyBetween>
                        <Text sm tabularNums>{r.pay}</Text>
                        <Text tag="span" tertiary><ArrowIcon /></Text>
                      </Row>
                    </Row>
                  ))}
                </Col>
              </Card>
            ))}
          </Col>

          <Text secondary>
            No role for you yet? Tell us what you would work on at <Link href="mailto:jobs@fieldnote.app">jobs@fieldnote.app</Link>.
          </Text>
        </Col>
      </Container>
    </Section>
  );
}
