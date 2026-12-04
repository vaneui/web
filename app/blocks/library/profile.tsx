import { Avatar, Button, Card, Col, Container, Field, Grid2, PageTitle, Row, Section, Text } from "@vaneui/ui";

export function Profile() {
  return (
    <Section>
      <Container itemsStretch>
        <Col lg className="max-w-2xl">
          <Col xs>
            <PageTitle>Profile</PageTitle>
            <Text secondary>This is how other people see you in Acme.</Text>
          </Col>
          <Card tag="form" onSubmit={(e) => e.preventDefault()}>
            <Row lg>
              <Avatar xl name="Ana Diaz" alt="" />
              <Col sm>
                <Row sm flexWrap>
                  <Button type="button">Change photo</Button>
                  <Button type="button" ghost danger>Remove</Button>
                </Row>
                <Text xs tertiary>JPG or PNG, at least 256 by 256 pixels.</Text>
              </Col>
            </Row>
            <Grid2>
              <Field type="text" label="First name" name="firstName" defaultValue="Ana" autoComplete="given-name" />
              <Field type="text" label="Last name" name="lastName" defaultValue="Diaz" autoComplete="family-name" />
            </Grid2>
            <Field type="text" label="Username" name="username" defaultValue="anadiaz" startSection="@"
                   description="Your profile lives at acme.com/@anadiaz." autoComplete="username" />
            <Field textarea label="Bio" name="bio" defaultValue="Product designer on the billing team. Ask me about forms."
                   description="Shown on your profile and next to your comments." />
            <Row justifyEnd mobileStack itemsStretch>
              <Button type="button" secondary mobileWFull>Cancel</Button>
              <Button type="submit" filled mobileWFull>Save profile</Button>
            </Row>
          </Card>
        </Col>
      </Container>
    </Section>
  );
}
