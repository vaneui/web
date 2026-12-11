import { Badge, Button, Card, Col, Container, Grid3, Progress, Row, Stack, Text, Title } from "@vaneui/ui";
import { InvitePeopleCard } from "./invite-people";
import { MembersTable } from "./members-table";
import { PendingInvitesCard } from "./pending-invites";
import { Svg } from "./_shared";

export function TeamMembers() {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Container tag="main" primary transparent itemsStretch>
        <Stack lg flexNoWrap>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Team members</Title>
              <Text secondary>Members edit every report in Growth team. Viewers see what is shared with them.</Text>
            </Col>
            <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Export list</Button>
          </Row>

          <Grid3 tabularNums className="max-tablet:grid-cols-3 max-mobile:grid-cols-1">
            <Card>
              <Row justifyBetween><Text sm secondary>Seats used</Text><Text xs tertiary>Growth plan</Text></Row>
              <Title tag="p" xl>8 of 10</Title>
              <Progress xs accent value={80} aria-label="Seats used" />
            </Card>
            <Card>
              <Text sm secondary>Pending invites</Text>
              <Title tag="p" xl>2</Title>
              <Text xs tertiary>Invites expire after 7 days</Text>
            </Card>
            <Card>
              <Text sm secondary>Two-step sign-in</Text>
              <Title tag="p" xl>7 of 8</Title>
              <Row xs><Badge warning dot>1 member without it</Badge></Row>
            </Card>
          </Grid3>

          <InvitePeopleCard />

          <MembersTable />

          <PendingInvitesCard />
        </Stack>
      </Container>
    </Col>
  );
}
