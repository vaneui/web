import { Avatar, AvatarGroup, Badge, Col, Container, Divider, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { face } from "./_shared";

type Milestone = { year: string; month: string; title: string; text: string; people?: string[]; now?: boolean };

const milestones: Milestone[] = [
  {
    year: "2021", month: "Mar", title: "Two analysts and one spreadsheet",
    text: "Kenji and Mei rebuilt revenue reporting for a Lisbon startup every month. They wrote a script so they would never do it by hand again.",
    people: ["Kenji Sato", "Mei Chen"],
  },
  {
    year: "2021", month: "Nov", title: "The script becomes Fieldnote",
    text: "Twenty companies paid for it before it had a name. The first churn alert went out to a founder who called the account the same day.",
  },
  {
    year: "2023", month: "May", title: "Forecasts, and an office in Porto",
    text: "Customers asked what next quarter would look like. Elena and Tomas built forecasts from the Porto office, ten people strong by the end of the year.",
    people: ["Elena Petrova", "Tomas Novak"],
  },
  {
    year: "2024", month: "Sep", title: "1,000 companies",
    text: "The thousandth company connected billing on a Tuesday. Most of them found us through a finance team that had moved jobs.",
  },
  {
    year: "2026", month: "Today", title: "1,900 companies and $2.4B a month",
    text: "38 people in Lisbon and Porto, alerts in team chat, sync to data warehouses, and a Monday email that most customers read before their coffee.",
    now: true,
  },
];

/** The company story as a vertical timeline: date, a dot on the line, and what happened, with the people who did it */
export function Timeline() {
  return (
    <Section lg>
      <Container>
        <Col xl wFull className="max-w-3xl">
          <Col>
            <SectionTitle xl>How a spreadsheet became Fieldnote</SectionTitle>
            <Text lg secondary>Five years, from a script two analysts wrote for themselves to the numbers 1,900 companies read on Monday.</Text>
          </Col>

          <Col as="ol" noGap>
            {milestones.map((m, i) => {
              const last = i === milestones.length - 1;
              return (
                <Row as="li" key={m.title} lg itemsStretch>
                  {/* The year and the dot sit in rows as tall as the title's first line, so the three line up */}
                  <Col noGap noShrink className="w-10" tabularNums>
                    <Row className="h-7 max-mobile:h-6">
                      <Text sm fontSemibold accent={m.now}>{m.year}</Text>
                    </Row>
                    <Text xs secondary>{m.month}</Text>
                  </Col>
                  <Col noGap itemsCenter noShrink>
                    <Row className="h-7 max-mobile:h-6">
                      <Col noGap noShrink pill accent filled={m.now} border strongBorder className="size-3.5" />
                    </Row>
                    {last ? null : <Divider vertical flex1 />}
                  </Col>
                  <Col lg gapXs flex1 minW0 marginB={!last}>
                    <Row sm flexWrap>
                      <Title as="h3">{m.title}</Title>
                      {m.now ? <Badge accent>Now</Badge> : null}
                    </Row>
                    <Text secondary>{m.text}</Text>
                    {m.people ? (
                      <Row sm>
                        <AvatarGroup sm aria-hidden="true">
                          {m.people.map((name) => <Avatar key={name} src={face(name)} name={name} alt="" />)}
                        </AvatarGroup>
                        <Text sm secondary>{m.people.join(" and ")}</Text>
                      </Row>
                    ) : null}
                  </Col>
                </Row>
              );
            })}
          </Col>
        </Col>
      </Container>
    </Section>
  );
}
