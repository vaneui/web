import { Avatar, Button, Checkbox, Col, Divider, Field, Grid2, Img, Label, Link, Row, Section, Text, Title } from "@vaneui/ui";

// One accent hue: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";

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

function Stars() {
  return (
    <Row xs noGap aria-label="5 out of 5 stars" role="img">
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" style={{ fill: ACCENT }} />
        </svg>
      ))}
    </Row>
  );
}

const DASHBOARD_ALT = "The Fieldnote revenue dashboard: four stat cards, a revenue chart and a customer table";

export function SignIn() {
  return (
    <Row tag="main" noGap itemsStretch className="min-h-dvh">
      {/* The form side: logo on top, the form in the middle, the small print at the bottom */}
      <Section flex1 itemsStretch justifyBetween lg>
        <Row sm>
          <Logo />
          <Text lg fontSemibold>Fieldnote</Text>
        </Row>

        <Col tag="form" lg wFull className="max-w-sm mx-auto" onSubmit={(e) => e.preventDefault()}>
          <Col xs>
            <Title tag="h1" xl>Welcome back</Title>
            <Text secondary>Sign in to see this week&apos;s revenue.</Text>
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
          <Col>
            <Field md type="email" label="Work email" name="email" autoComplete="email" placeholder="ana@fieldnote.app" required />
            <Field md type="password" label="Password" name="password" autoComplete="current-password" required />
            <Row justifyBetween flexWrap>
              <Label row itemsCenter>
                <Checkbox name="remember" defaultChecked />
                Keep me signed in
              </Label>
              <Link href="/forgot-password" sm>Forgot password?</Link>
            </Row>
          </Col>
          <Button type="submit" filled md wFull>Sign in</Button>
          <Text sm secondary textCenter>New to Fieldnote? <Link href="/signup">Start a free trial</Link></Text>
        </Col>

        <Row justifyBetween flexWrap>
          <Text xs tertiary>© 2026 Fieldnote, Inc.</Text>
          <Row sm>
            <Link href="/privacy" xs secondary noUnderline>Privacy</Link>
            <Link href="/terms" xs secondary noUnderline>Terms</Link>
          </Row>
        </Row>
      </Section>

      {/* The product side, from 1024px: a customer quote over the dashboard, cut off by the edges */}
      <Col secondary flex1 tabletHide overflowHidden justifyBetween xl className="pt-16 pl-16">
        <Col lg className="max-w-lg pr-16">
          <Stars />
          <Text xl fontMedium primary>
            &ldquo;Fieldnote replaced three spreadsheets and our Monday numbers meeting. A churn question now takes a minute, not a week.&rdquo;
          </Text>
          <Row>
            <Avatar src="/images/avatars/maya-okafor.svg" name="Maya Okafor" />
            <Col noGap>
              <Text sm fontSemibold primary>Maya Okafor</Text>
              <Text sm>VP Finance, Halcyon Labs</Text>
            </Col>
          </Row>
        </Col>
        <Col noGap className="w-[880px]">
          <Img src="/images/blocks/fieldnote-dashboard-light.webp" width={1920} height={1200} wFull border shadow alt={DASHBOARD_ALT}
               className="dark:hidden" />
          <Img src="/images/blocks/fieldnote-dashboard-dark.webp" width={1920} height={1200} wFull border shadow alt={DASHBOARD_ALT}
               className="hidden dark:block" />
        </Col>
      </Col>
    </Row>
  );
}
