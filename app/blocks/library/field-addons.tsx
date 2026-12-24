import { useState } from "react";
import { Badge, Button, Card, Col, Container, Field, Grid2, IconButton, Input, Kbd, PageTitle, Row, Section, Text, Title } from "@vaneui/ui";
import { Check, Clock, Copy, Eye, EyeOff, Mail, Search } from "lucide-react";
import { SlackAlert } from "./slack-alert";

export function FieldAddons() {
  const [drop, setDrop] = useState("5");
  const [channel, setChannel] = useState("revenue-alerts");
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const key = "fn_live_8Kd29xQa4LmT7wZ3";

  const copy = () => {
    navigator.clipboard?.writeText(key);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Section>
      <Container itemsStretch>
        <Col lg>
          <Row justifyBetween mobileStack itemsStretch>
            <Col xs noGap>
              <PageTitle>Alerts and API</PageTitle>
              <Text secondary>When Fieldnote should speak up, and how other tools reach it.</Text>
            </Col>
            <Input type="search" aria-label="Search settings" placeholder="Search settings" startSection={<Search size={16} />}
                   endSection={<Kbd xs>⌘K</Kbd>} alignSelfCenter className="w-64" mobileWFull />
          </Row>

          <Row itemsStart lg desktopStack>
            <Col tag="form" lg flex1 minW0 desktopWFull onSubmit={(e) => e.preventDefault()}>
              <Card tag="section" aria-labelledby="alerts-title" lg>
                <Col xs noGap>
                  <Title id="alerts-title" tag="h2">Revenue alerts</Title>
                  <Text sm secondary>Checked every hour against the last 30 days.</Text>
                </Col>
                <Grid2>
                  <Field type="number" label="Alert when MRR drops by" name="drop" endSection="%" min={1} max={50}
                         value={drop} onChange={(e) => setDrop(e.target.value)} />
                  <Field type="number" label="Flag a lost account above" name="lost" startSection="$" endSection="MRR" defaultValue="500" min={0} />
                  <Field type="text" label="Post to Slack" name="channel" startSection="#" value={channel}
                         onChange={(e) => setChannel(e.target.value.replace(/^#/, ""))} />
                  <Field type="email" label="Also email" name="email" startSection={<Mail size={16} />} defaultValue="finance@fieldnote.app" />
                </Grid2>
                <Field select label="Quiet hours" name="quiet" startSection={<Clock size={16} />} defaultValue="night"
                       description="Alerts that fire in quiet hours wait for the morning digest.">
                  <option value="none">None, alert at any time</option>
                  <option value="night">10 PM to 7 AM, Lisbon time</option>
                  <option value="weekend">Nights and weekends</option>
                </Field>
              </Card>

              <Card tag="section" aria-labelledby="api-title" lg>
                <Row justifyBetween itemsStart>
                  <Col xs noGap>
                    <Title id="api-title" tag="h2">API and webhooks</Title>
                    <Text sm secondary>Read your numbers from scripts, BI tools and your own app.</Text>
                  </Col>
                  <Badge success dot>Live</Badge>
                </Row>
                <Field type={showKey ? "text" : "password"} label="Secret key" name="apiKey" defaultValue={key} readOnly
                       description="Full read access to this workspace. Keep it out of code you share."
                       endSection={
                         <Row xs noGap>
                           <IconButton type="button" xs ghost secondary aria-label="Show the key" aria-pressed={showKey}
                                       onClick={() => setShowKey((s) => !s)}>{showKey ? <EyeOff size={16} /> : <Eye size={16} />}</IconButton>
                           <IconButton type="button" xs ghost secondary aria-label={copied ? "Copied" : "Copy the key"}
                                       onClick={copy}>{copied ? <Check size={16} /> : <Copy size={16} />}</IconButton>
                         </Row>
                       } />
                <Field type="text" label="Webhook URL" name="webhook" startSection="https://" defaultValue="ops.fieldnote.app/hooks/revenue"
                       description="We send a signed POST for every new, upgraded and cancelled subscription." />
                <Row justifyBetween flexWrap>
                  <Text xs tertiary>Key last used 2 hours ago from Lisbon</Text>
                  <Button type="button" ghost danger>Roll the key</Button>
                </Row>
              </Card>

              <Row justifyEnd mobileStack itemsStretch>
                <Button type="button" secondary mobileWFull>Cancel</Button>
                <Button type="submit" filled mobileWFull>Save changes</Button>
              </Row>
            </Col>

            {/* What the alert looks like in Slack, with the values above */}
            <SlackAlert sticky desktopWFull className="w-80" channel={channel} drop={drop} />
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
