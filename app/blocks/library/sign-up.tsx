import { useState, type ReactNode } from "react";
import { Avatar, AvatarGroup, Badge, Button, Card, Col, Container, Divider, Field, Grid2, Link, PageTitle, Progress, Row, Section,
  Text, Title } from "@vaneui/ui";

// One accent hue: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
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

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7Z" />
      <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9Z" />
    </svg>
  );
}

function GithubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

const perks = [
  { title: "Connected in two clicks", text: "Stripe, Chargebee, Paddle and Recurly. We read your history back to the first invoice.",
    icon: <Svg><path d="M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4" /></Svg> },
  { title: "Every number from day one", text: "MRR, churn, cohorts and a twelve-month forecast, without a spreadsheet.",
    icon: <Svg><path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /></Svg> },
  { title: "Bring the whole team", text: "Unlimited seats during the trial, with views for finance, sales and success.",
    icon: <Svg><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" /></Svg> },
];

const readers = ["maya-okafor", "jonas-lindqvist", "hannah-weiss", "ravi-menon", "amara-nwosu"];

/** 0 to 4: length and the kinds of characters a password mixes */
function strength(pw: string) {
  if (!pw) return 0;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
  return Math.min(4, (pw.length >= 12 ? 2 : pw.length >= 8 ? 1 : 0) + (kinds >= 3 ? 2 : kinds >= 2 ? 1 : 0));
}
const levels = ["Too short", "Weak", "Fair", "Good", "Strong"];

export function SignUp() {
  const [password, setPassword] = useState("");
  const score = strength(password);

  return (
    <Section tag="main" justifyCenter lg className="min-h-dvh">
      <Container itemsStretch>
        <Row itemsCenter xl tabletStack>
          {/* Why sign up: what the trial gives, and who uses it */}
          <Col xl flex1 minW0 tabletWFull>
            <Row sm>
              <Logo />
              <Text lg fontSemibold>Fieldnote</Text>
            </Row>
            <Col>
              <Badge accent wFit>14-day free trial, no card needed</Badge>
              <PageTitle lg>Know your revenue by Monday morning</PageTitle>
              <Text lg secondary className="max-w-lg">Connect your billing and see where growth comes from, and where it leaks, in ten minutes.</Text>
            </Col>
            <Col lg tag="ul">
              {perks.map((p) => (
                <Row key={p.title} tag="li" itemsStart>
                  <Col accent pill itemsCenter justifyCenter noShrink className="size-9">{p.icon}</Col>
                  <Col xs noGap className="max-w-md">
                    <Text fontSemibold>{p.title}</Text>
                    <Text sm secondary>{p.text}</Text>
                  </Col>
                </Row>
              ))}
            </Col>
            <Row flexWrap>
              <AvatarGroup sm aria-label="Some of our customers">
                {readers.map((r) => <Avatar key={r} src={face(r)} name={r.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")} />)}
              </AvatarGroup>
              <Text sm secondary>Used by 1,200 finance and growth teams</Text>
            </Row>
          </Col>

          {/* The form */}
          <Card tag="form" lg shadow tabletWFull className="w-[440px]" onSubmit={(e) => e.preventDefault()}>
            <Col xs>
              <Title tag="h1" lg>Create your account</Title>
              <Text sm secondary>Already have one? <Link href="/signin">Sign in</Link></Text>
            </Col>
            <Grid2 sm className="max-mobile:grid-cols-2">
              <Button type="button" md wFull><GoogleIcon /> Google</Button>
              <Button type="button" md wFull><GithubIcon /> GitHub</Button>
            </Grid2>
            <Row sm>
              <Divider />
              <Text xs tertiary whitespaceNowrap>or with email</Text>
              <Divider />
            </Row>
            <Field md type="text" label="Full name" name="name" autoComplete="name" placeholder="Ana Diaz" required />
            <Field md type="email" label="Work email" name="email" autoComplete="email" placeholder="ana@company.com" required />
            <Col sm>
              <Field md type="password" label="Password" name="password" autoComplete="new-password" required minLength={8}
                     value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby="password-strength" />
              <Row sm>
                <Progress xs value={score} max={4} aria-label="Password strength"
                          danger={score > 0 && score < 2} warning={score === 2} success={score > 2} />
                <Text id="password-strength" xs secondary whitespaceNowrap textRight className="w-16">
                  {password ? levels[score] : "12+ chars"}
                </Text>
              </Row>
            </Col>
            <Button type="submit" filled md wFull>Create account</Button>
            <Text xs tertiary textCenter>
              By signing up you agree to the <Link href="/terms">Terms</Link> and the <Link href="/privacy">Privacy Policy</Link>.
            </Text>
          </Card>
        </Row>
      </Container>
    </Section>
  );
}
