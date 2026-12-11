import { Avatar, Col, Container, Row, Stack, Text, Title } from "@vaneui/ui";
import { DeleteAccountCard } from "./delete-account";
import { EmailAlertsCard } from "./email-alerts";
import { ProfileSettingsCard } from "./profile-settings";
import { SettingsNav } from "./settings-nav";
import { Logo, face } from "./_shared";

export function SettingsPage({ current = "/settings/profile" }: { current?: string }) {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Row tag="header" paddingX justifyBetween primary borderB className="h-14">
        <Row sm>
          <Logo />
          <Text fontSemibold>Fieldnote</Text>
          <Text tertiary aria-hidden="true">/</Text>
          <Text secondary>Settings</Text>
        </Row>
        <Avatar sm src={face("ana-diaz")} name="Ana Diaz" />
      </Row>

      <Container tag="main" primary transparent itemsStretch>
        <Stack lg flexNoWrap>
          <Col xs noGap>
            <Title tag="h1" xl>Settings</Title>
            <Text secondary>Your profile, your alerts and the Growth team workspace.</Text>
          </Col>

          <Row xl itemsStart tabletStack>
            <SettingsNav current={current} />

            <Col lg flex1 minW0 wFull>
              <ProfileSettingsCard />
              <EmailAlertsCard />
              <DeleteAccountCard />
            </Col>
          </Row>
        </Stack>
      </Container>
    </Col>
  );
}
