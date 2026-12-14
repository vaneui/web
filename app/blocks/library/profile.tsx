import { useState } from "react";
import { Avatar, Button, Card, Col, Container, Field, Grid2, PageTitle, Row, Section, SegmentedControl, SegmentedControlItem,
  Text } from "@vaneui/ui";
import { Svg } from "./_shared";
import { PinIcon, ProfileCard, statuses, type Status } from "./profile-card";

const UploadIcon = () => <Svg size={14}><path d="M12 16V4M7 9l5-5 5 5M4 20h16" /></Svg>;

export function Profile() {
  const [p, setP] = useState({
    first: "Ana", last: "Diaz", title: "Revenue analyst", team: "Finance", location: "Lisbon, Portugal",
    bio: "I keep the MRR numbers honest. Ask me about cohorts, refunds and why March looks odd.",
  });
  const [status, setStatus] = useState<Status>("available");
  const set = (key: keyof typeof p) => (e: { target: { value: string } }) => setP((prev) => ({ ...prev, [key]: e.target.value }));
  const name = `${p.first} ${p.last}`.trim() || "Your name";

  return (
    <Section>
      <Container itemsStretch>
        <Col lg>
          <Col xs noGap>
            <PageTitle>Your profile</PageTitle>
            <Text secondary>Teammates see this next to your reports, comments and mentions.</Text>
          </Col>

          <Row itemsStart xl tabletStack>
            <Card tag="form" lg flex1 minW0 tabletWFull onSubmit={(e) => e.preventDefault()}>
              <Row lg>
                <Avatar xl src="/images/avatars/ana-diaz.svg" name={name} alt="" />
                <Col sm>
                  <Row sm flexWrap>
                    <Button type="button"><UploadIcon /> Upload a photo</Button>
                    <Button type="button" ghost danger>Remove</Button>
                  </Row>
                  <Text xs tertiary>PNG or JPG, at least 256 by 256 pixels.</Text>
                </Col>
              </Row>
              <Grid2>
                <Field type="text" label="First name" name="firstName" autoComplete="given-name" value={p.first} onChange={set("first")} />
                <Field type="text" label="Last name" name="lastName" autoComplete="family-name" value={p.last} onChange={set("last")} />
                <Field type="text" label="Job title" name="title" autoComplete="organization-title" value={p.title} onChange={set("title")} />
                <Field select label="Team" name="team" value={p.team} onChange={set("team")}>
                  <option>Finance</option>
                  <option>Sales</option>
                  <option>Customer success</option>
                  <option>Product</option>
                </Field>
              </Grid2>
              <Field type="text" label="Location" name="location" startSection={<PinIcon />} value={p.location} onChange={set("location")}
                     description="Your local time shows on your profile, so people know when to expect a reply." />
              <Field textarea label="About you" name="bio" rows={3} value={p.bio} onChange={set("bio")} maxLength={160}
                     description={`${p.bio.length} of 160 characters`} />
              <Col sm>
                <Text sm fontMedium id="status-label">Status</Text>
                <SegmentedControl name="status" value={status} onChange={(e) => setStatus(e.target.value as Status)} aria-labelledby="status-label">
                  {(Object.keys(statuses) as Status[]).map((s) => (
                    <SegmentedControlItem key={s} value={s}>{statuses[s].label}</SegmentedControlItem>
                  ))}
                </SegmentedControl>
              </Col>
              <Row justifyEnd mobileStack itemsStretch>
                <Button type="button" secondary mobileWFull>Cancel</Button>
                <Button type="submit" filled mobileWFull>Save profile</Button>
              </Row>
            </Card>

            {/* The live preview: the card teammates see, built from the fields as you type */}
            <Col sm sticky tabletWFull className="w-80 max-tablet:max-w-sm">
              <Text xs fontMedium secondary uppercase>Preview</Text>
              <ProfileCard aria-label="Profile preview" name={name} jobTitle={p.title} team={p.team} location={p.location} bio={p.bio} status={status} />
            </Col>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
