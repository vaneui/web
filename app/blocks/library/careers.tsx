import { useState } from "react";
import { Badge, Card, Chip, Col, Container, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { ArrowRight, MapPin } from "lucide-react";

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
            <SectionTitle xl>Open roles</SectionTitle>
            <Text lg secondary className="max-w-2xl">
              Every role lists its pay range. Interviews take three conversations and one paid task, and you hear back within a week.
            </Text>
          </Col>

          <Row sm flexWrap role="group" aria-label="Team">
            {teams.map((t) => {
              const count = t === "All" ? roles.length : roles.filter((r) => r.team === t).length;
              return (
                <Chip key={t} as="button" itemsBaseline cursorPointer focusVisible primary={team === t} filled={team === t}
                      aria-pressed={team === t} onClick={() => setTeam(t)}>
                  {t} <Text as="span" xs secondary={team !== t} tabularNums>{count}</Text>
                </Chip>
              );
            })}
          </Row>

          <Col lg>
            {groups.map((g) => (
              <Card key={g} as="section" aria-label={g} noPadding noGap>
                <Row padding justifyBetween itemsBaseline borderB>
                  <Title as="h3">{g}</Title>
                  <Text sm secondary tabularNums>{roles.filter((r) => r.team === g).length} open</Text>
                </Row>
                <Col as="ul" noGap divided>
                  {roles.filter((r) => r.team === g).map((r) => (
                    <Row key={r.title} as="li" padding justifyBetween mobileStack itemsStretch>
                      <Col xs noGap minW0>
                        <Row sm flexWrap>
                          <Text fontMedium><Link href={`/careers/${r.title.toLowerCase().replace(/[^a-z]+/g, "-")}`} primary noUnderline>{r.title}</Link></Text>
                          {r.isNew && <Badge accent>New</Badge>}
                        </Row>
                        <Row sm flexWrap>
                          <Row xs><Text as="span" tertiary><MapPin size={14} /></Text><Text sm secondary>{r.place}</Text></Row>
                          <Text sm secondary>{r.type}</Text>
                        </Row>
                      </Col>
                      <Row sm noShrink justifyBetween>
                        <Text sm tabularNums>{r.pay}</Text>
                        <Text as="span" tertiary><ArrowRight size={14} /></Text>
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
