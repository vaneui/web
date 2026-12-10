import type { ReactNode } from "react";
import {
  Avatar, Badge, Button, Card, Col, Container, Divider, Field, Grid2, NavLink, Row, Stack, Switch, Text, Title,
} from "@vaneui/ui";

const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
// Illustrated avatars (CC0). Without the files, Avatar shows the initials.
const face = (file: string) => `/images/avatars/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function Logo() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect width="28" height="28" rx="7" style={{ fill: ACCENT }} />
      <path d="M8 18.5 L12 13.5 L15.5 16.5 L20 9.5" fill="none" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const sections = [
  { group: "Account", items: [
    { href: "/settings/profile", label: "Profile", icon: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></> },
    { href: "/settings/notifications", label: "Notifications", icon: <path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /> },
    { href: "/settings/security", label: "Security", icon: <><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></> },
  ] },
  { group: "Workspace", items: [
    { href: "/settings/general", label: "General", icon: <><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" /></> },
    { href: "/settings/members", label: "Members", count: 8, icon: <><circle cx="9" cy="8" r="4" /><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M16 4a4 4 0 0 1 0 8M22 20c0-3-2-5-5-5.5" /></> },
    { href: "/settings/billing", label: "Billing", icon: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18" /></> },
    { href: "/settings/integrations", label: "Integrations", icon: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><path d="M14 6.5h3.5V10M10 17.5H6.5V14" /></> },
    { href: "/settings/api", label: "API keys", icon: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M17 6l3 3" /></> },
  ] },
];
const all = sections.flatMap((s) => s.items);

const alerts = [
  { id: "summary", title: "Weekly summary", text: "Revenue, churn and the top movers, every Monday at 8:00.", on: true },
  { id: "churn", title: "Churn alerts", text: "When an account worth more than $500 a month shows risk.", on: true },
  { id: "mentions", title: "Mentions and comments", text: "When someone mentions you on a report.", on: true },
  { id: "product", title: "Product updates", text: "New features and changes, about once a month.", on: false },
];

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
            <Col tag="nav" aria-label="Settings sections" lg noShrink sticky tabletHide className="w-56 top-6">
              {sections.map((s) => (
                <Col key={s.group} sm>
                  <Row sm paddingX><Text xs tertiary fontMedium>{s.group}</Text></Row>
                  <Col noGap glide>
                    {s.items.map((item) => (
                      <NavLink key={item.href} href={item.href} active={item.href === current} secondary={item.href !== current}>
                        <Svg>{item.icon}</Svg> {item.label}
                        {"count" in item ? <Badge xs>{item.count}</Badge> : null}
                      </NavLink>
                    ))}
                  </Col>
                </Col>
              ))}
            </Col>
            <Row tag="nav" aria-label="Settings sections" noGap tabletShow relative overflowXAuto borderB wFull>
              {all.map((item) => (
                <NavLink key={item.href} href={item.href} ghost sharp wFit indicatorBottom whitespaceNowrap active={item.href === current} secondary={item.href !== current}>
                  {item.label}
                </NavLink>
              ))}
            </Row>

            <Col lg flex1 minW0 wFull>
              <Card tag="form" lg>
                <Col xs noGap>
                  <Title tag="h2">Profile</Title>
                  <Text secondary>How you appear on shared reports and comments.</Text>
                </Col>
                <Row lg mobileStack className="max-mobile:items-start">
                  <Avatar xl src={face("ana-diaz")} name="Ana Diaz" />
                  <Col sm noGap>
                    <Row sm>
                      <Button secondary type="button">Upload a photo</Button>
                      <Button ghost secondary type="button">Remove</Button>
                    </Row>
                    <Text xs tertiary>A square PNG or JPG, at least 256px.</Text>
                  </Col>
                </Row>
                <Grid2>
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

              <Card lg>
                <Col xs noGap>
                  <Title tag="h2">Email alerts</Title>
                  <Text secondary>Pick what reaches your inbox. Alerts in the app stay on.</Text>
                </Col>
                <Col noGap divided>
                  {alerts.map((a) => (
                    <Row key={a.id} justifyBetween paddingY>
                      <Col noGap minW0>
                        <Text sm fontMedium id={`alert-${a.id}`}>{a.title}</Text>
                        <Text sm secondary>{a.text}</Text>
                      </Col>
                      <Switch aria-labelledby={`alert-${a.id}`} defaultChecked={a.on} />
                    </Row>
                  ))}
                </Col>
              </Card>

              <Card lg danger>
                <Row justifyBetween tabletStack className="max-tablet:items-start">
                  <Col xs noGap>
                    <Title tag="h2" primary>Delete your account</Title>
                    <Text primary>Your reports move to Kenji Sato, the workspace owner. This cannot be undone.</Text>
                  </Col>
                  <Button danger filled noShrink>Delete account</Button>
                </Row>
              </Card>
            </Col>
          </Row>
        </Stack>
      </Container>
    </Col>
  );
}
