import { Avatar, AvatarGroup, Button, Card, Col, Container, Grid4, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";
import { face } from "./_shared";
import { TeamMember, team } from "./team-member";

// Two of the 30 people not in the grid; the group counts the rest
const others = [["ana-diaz", "Ana Diaz"], ["lee-park", "Lee Park"]];

/** The people behind the product: a grid of team cards and a hiring note with the rest of the team */
export function TeamGrid() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col itemsCenter>
            <SectionTitle xl textCenter className="text-balance">The team behind the numbers</SectionTitle>
            <Text lg secondary textCenter className="max-w-2xl text-balance">
              Analysts, engineers and designers who have all closed a month-end by hand, and would rather not again.
            </Text>
          </Col>

          <Grid4 className="max-tablet:grid-cols-2 max-mobile:grid-cols-1">
            {team.map((m) => <TeamMember key={m.file} member={m} />)}
          </Grid4>

          <Card lg row justifyBetween itemsCenter tabletStack>
            <Row lg mobileStack itemsStart>
              <AvatarGroup aria-label="The rest of the team" max={2} total={30}>
                {others.map(([file, name]) => <Avatar key={file} src={face(file)} name={name} />)}
              </AvatarGroup>
              <Col xs noGap>
                <Title>And 30 more in Lisbon and Porto</Title>
                <Text secondary>We are hiring engineers, analysts and a designer this winter.</Text>
              </Col>
            </Row>
            <Button href="/careers" filled md noShrink tabletWFull>See open roles</Button>
          </Card>
        </Col>
      </Container>
    </Section>
  );
}
