import { Avatar, AvatarGroup, Badge, Button, Card, Col, Divider, Field, Link, Row, Text, Title } from "@vaneui/ui";
import { AuthFrame } from "./_auth";
import { Logo, face } from "./_shared";

const team = [["Kenji Sato", "kenji-sato"], ["Sofia Rossi", "sofia-rossi"], ["Mei Chen", "mei-chen"], ["Tomas Novak", "tomas-novak"]];

/** Accept an invitation: who invited you to which workspace and as what, the team, and a short form to join */
export function AcceptInvite() {
  return (
    <AuthFrame>
      <Col lg>
        <Col itemsCenter textCenter>
          <Avatar lg src={face("kenji-sato")} name="Kenji Sato" />
          <Col xs itemsCenter>
            <Title tag="h1" xl textCenter className="text-balance">Kenji invited you to Fieldnote Finance</Title>
            <Text secondary textCenter>Join to read the revenue reports your team shares every Monday.</Text>
          </Col>
        </Col>

        <Card sm secondary row justifyBetween>
          <Row sm minW0>
            <Logo />
            <Col noGap minW0>
              <Text sm fontMedium>Fieldnote Finance</Text>
              <Text xs secondary>12 members, 9 reports</Text>
            </Col>
          </Row>
          <Row sm noShrink>
            <AvatarGroup xs max={3} total={12} aria-label="12 members">
              {team.map(([n, f]) => <Avatar key={n} src={face(f)} name={n} />)}
            </AvatarGroup>
          </Row>
        </Card>

        <Col tag="form" onSubmit={(e) => e.preventDefault()}>
          <Field md type="email" label="Email" name="email" value="ana@fieldnote.app" readOnly description="Invitations go to one address. Ask Kenji to invite another one." />
          <Field md type="text" label="Your name" name="name" autoComplete="name" placeholder="Ana Diaz" required />
          <Field md type="password" label="Password" name="password" autoComplete="new-password" required description="At least 10 characters." />
          <Row justifyBetween>
            <Text sm secondary>You join as</Text>
            <Badge accent>Member, can edit reports</Badge>
          </Row>
          <Button type="submit" filled md wFull>Join Fieldnote Finance</Button>
        </Col>

        <Divider />
        <Text sm secondary textCenter wFull>
          Already have an account? <Link href="/signin?invite=fn-finance">Sign in to accept</Link>
        </Text>
      </Col>
    </AuthFrame>
  );
}
