import { useState, type ReactNode } from "react";
import { Badge, Button, Card, Col, Container, Field, Grid2, IconButton, Input, Kbd, PageTitle, Row, Section, Text, Title } from "@vaneui/ui";

// One accent hue: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const SearchIcon = () => <Svg><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></Svg>;
const MailIcon = () => <Svg><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></Svg>;
const ClockIcon = () => <Svg><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>;
const CopyIcon = () => <Svg><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></Svg>;
const CheckIcon = () => <Svg><path d="m5 12 5 5 9-10" /></Svg>;
const DownIcon = () => <Svg size={12}><path d="m3 7 6 6 4-4 8 8M21 11v6h-6" /></Svg>;
function EyeIcon({ off }: { off: boolean }) {
  return (
    <Svg>
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </Svg>
  );
}

function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The last two weeks of MRR, in thousands, ending in the drop the alert reports */
const DAYS = [101.2, 101.8, 102.4, 102.1, 103.0, 103.6, 103.9, 104.2, 104.0, 104.6, 104.9, 104.6, 98.1];
function Spark() {
  const W = 240, H = 48, min = 96, max = 106;
  const pts = DAYS.map((v, i) => `${(i * W) / (DAYS.length - 1)},${H - ((v - min) / (max - min)) * H}`);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-12" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={pts.join(" ")} fill="none" style={{ stroke: ACCENT }} strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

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
            <Input type="search" aria-label="Search settings" placeholder="Search settings" startSection={<SearchIcon />}
                   endSection={<Kbd xs>⌘K</Kbd>} className="w-64 self-center" mobileWFull />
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
                  <Field type="email" label="Also email" name="email" startSection={<MailIcon />} defaultValue="finance@fieldnote.app" />
                </Grid2>
                <Field select label="Quiet hours" name="quiet" startSection={<ClockIcon />} defaultValue="night"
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
                                       onClick={() => setShowKey((s) => !s)}><EyeIcon off={showKey} /></IconButton>
                           <IconButton type="button" xs ghost secondary aria-label={copied ? "Copied" : "Copy the key"}
                                       onClick={copy}>{copied ? <CheckIcon /> : <CopyIcon />}</IconButton>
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
            <Card tag="aside" aria-label="Alert preview" sticky desktopWFull className="w-80">
              <Text xs secondary>Preview in #{channel || "channel"}</Text>
              <Row itemsStart sm>
                <Logo size={36} />
                <Col xs flex1 minW0>
                  <Row xs flexWrap>
                    <Text sm fontSemibold>Fieldnote</Text>
                    <Badge xs>App</Badge>
                    <Text xs tertiary>9:41 AM</Text>
                  </Row>
                  <Text sm>
                    <Text tag="span" sm fontSemibold>MRR dropped 6.2% today</Text>, past your {drop || 0}% limit.
                    Three accounts cancelled: Brightwave, Tidewell and Quarry Supply.
                  </Text>
                  <Card sm noGap>
                    <Row justifyBetween>
                      <Text sm fontSemibold tabularNums>$98,120</Text>
                      <Badge danger><DownIcon /> $6,480</Badge>
                    </Row>
                    <Spark />
                  </Card>
                  <Row xs>
                    <Button xs href="/revenue">Open in Fieldnote</Button>
                    <Button xs ghost secondary>Mute for a day</Button>
                  </Row>
                </Col>
              </Row>
            </Card>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
