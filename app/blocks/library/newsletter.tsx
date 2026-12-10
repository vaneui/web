import { Avatar, AvatarGroup, Badge, Button, Card, Col, Container, Input, Label, Link, Row, Section, SectionTitle, Text } from "@vaneui/ui";

const readers = [
  { file: "maya-okafor", name: "Maya Okafor" },
  { file: "ravi-menon", name: "Ravi Menon" },
  { file: "lucia-fernandez", name: "Lucía Fernández" },
  { file: "amara-nwosu", name: "Amara Nwosu" },
  { file: "noah-becker", name: "Noah Becker" },
];
const issues = [
  { href: "/notes/48", number: 48, date: "Dec 2", title: "Why net retention beats new revenue in a slow year", minutes: 6 },
  { href: "/notes/47", number: 47, date: "Nov 18", title: "Pricing pages from 30 subscription companies, compared", minutes: 9 },
  { href: "/notes/46", number: 46, date: "Nov 4", title: "The three churn signals that show up a month early", minutes: 5 },
];

export function Newsletter() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Card lg>
          <Row xl itemsStretch tabletStack>
            <Col lg flex1 justifyCenter>
              <Col>
                <Badge accent>Every other Tuesday</Badge>
                <SectionTitle xl className="text-balance">Revenue Notes</SectionTitle>
                <Text lg secondary>
                  One short email about the numbers subscription companies watch: what changed, why, and what other teams did about it.
                </Text>
              </Col>
              <form action="/subscribe">
                <Row mobileStack itemsStretch>
                  <Label srOnly flex1>
                    Email
                    <Input md type="email" name="email" autoComplete="email" required placeholder="you@company.com" />
                  </Label>
                  <Button type="submit" filled md noShrink>Subscribe</Button>
                </Row>
              </form>
              <Row sm>
                <AvatarGroup sm aria-label="Some of our readers">
                  {readers.map((r) => <Avatar key={r.file} src={`/images/avatars/${r.file}.svg`} name={r.name} />)}
                </AvatarGroup>
                <Text sm secondary>Read by 12,000 founders, finance and growth leads</Text>
              </Row>
            </Col>

            <Card secondary flex1 minW0>
              <Row justifyBetween>
                <Text sm fontMedium>Recent issues</Text>
                <Link href="/notes" sm>All 48 issues</Link>
              </Row>
              <Col noGap divided>
                {issues.map((i) => (
                  <Col key={i.number} xs paddingY>
                    <Text xs secondary tabularNums>Issue {i.number}, {i.date}. {i.minutes} min read</Text>
                    <Link href={i.href} primary noUnderline fontMedium>{i.title}</Link>
                  </Col>
                ))}
              </Col>
            </Card>
          </Row>
        </Card>
      </Container>
    </Section>
  );
}
