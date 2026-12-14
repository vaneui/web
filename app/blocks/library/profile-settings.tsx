import { Avatar, Button, Card, Col, Divider, Field, Grid2, Row, Text, Title } from "@vaneui/ui";
import { face } from "./_shared";

/** A profile form: photo upload, name, email, role, time zone, currency and an about field, with save and cancel */
export function ProfileSettingsCard() {
  return (
    <Card tag="form" lg>
      <Col xs noGap>
        <Title tag="h2">Profile</Title>
        <Text secondary>How you appear on shared reports and comments.</Text>
      </Col>
      <Row lg flexWrap>
        <Avatar xl src={face("ana-diaz")} name="Ana Diaz" />
        <Col sm flex1 className="min-w-48">
          <Row sm flexWrap>
            <Button secondary type="button">Upload a photo</Button>
            <Button ghost secondary type="button">Remove</Button>
          </Row>
          <Text xs tertiary>A square PNG or JPG, at least 256px.</Text>
        </Col>
      </Row>
      <Grid2 className="grid-cols-[repeat(auto-fit,minmax(max(10rem,40%),1fr))] max-tablet:grid-cols-[repeat(auto-fit,minmax(max(10rem,40%),1fr))] max-mobile:grid-cols-[repeat(auto-fit,minmax(max(10rem,40%),1fr))]">
        <Field type="text" label="First name" name="firstName" autoComplete="given-name" defaultValue="Ana" />
        <Field type="text" label="Last name" name="lastName" autoComplete="family-name" defaultValue="Diaz" />
        <Field type="email" label="Email" name="email" autoComplete="email" defaultValue="ana@fieldnote.app" description="We send alerts and the weekly summary here." />
        <Field select label="Role" name="role" defaultValue="growth">
          <option value="growth">Head of Growth</option>
          <option value="finance">Finance</option>
          <option value="success">Customer success</option>
          <option value="founder">Founder</option>
        </Field>
        <Field select label="Time zone" name="timezone" defaultValue="madrid">
          <option value="madrid">Madrid (UTC+1)</option>
          <option value="london">London (UTC+0)</option>
          <option value="newyork">New York (UTC-5)</option>
        </Field>
        <Field select label="Currency" name="currency" defaultValue="usd">
          <option value="usd">US dollar, $</option>
          <option value="eur">Euro, €</option>
          <option value="gbp">Pound, £</option>
        </Field>
      </Grid2>
      <Field textarea label="About" name="bio" defaultValue="I run growth at Fieldnote. Ask me about pricing tests and churn." description="Shown next to your name on shared reports." />
      <Divider />
      <Row justifyBetween flexWrap>
        <Text xs tertiary>Last saved Dec 9, 2026</Text>
        <Row sm>
          <Button secondary type="reset">Cancel</Button>
          <Button filled type="submit">Save changes</Button>
        </Row>
      </Row>
    </Card>
  );
}
