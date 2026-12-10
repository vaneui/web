import { useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Badge, Card, Col, Container, Divider, IconButton, Link, Row, Section, SectionTitle, SegmentedControl, SegmentedControlItem,
  Text, Title } from "@vaneui/ui";

// Token colors for the code sample, from the theme's text colors
const Kw = ({ children }: { children: ReactNode }) => <Text tag="span" accent inheritSize>{children}</Text>;
const Str = ({ children }: { children: ReactNode }) => <Text tag="span" success inheritSize>{children}</Text>;
const Dim = ({ children }: { children: ReactNode }) => <Text tag="span" secondary inheritSize>{children}</Text>;

const samples = {
  node: {
    label: "Node.js",
    install: "npm install @fieldnote/node",
    code: (
      <>
        <Kw>import</Kw> {"{ Fieldnote }"} <Kw>from</Kw> <Str>&quot;@fieldnote/node&quot;</Str>;{"\n\n"}
        <Kw>const</Kw> fieldnote = <Kw>new</Kw> Fieldnote(process.env.FIELDNOTE_KEY);{"\n\n"}
        <Dim>{"// Send one event when a plan changes"}</Dim>{"\n"}
        <Kw>await</Kw> fieldnote.track(<Str>&quot;subscription.upgraded&quot;</Str>, {"{"}{"\n"}
        {"  "}customer: <Str>&quot;cus_halcyon&quot;</Str>,{"\n"}
        {"  "}plan: <Str>&quot;enterprise&quot;</Str>,{"\n"}
        {"  "}mrr: <Kw>4800</Kw>,{"\n"}
        {"}"});
      </>
    ),
  },
  python: {
    label: "Python",
    install: "pip install fieldnote",
    code: (
      <>
        <Kw>import</Kw> os{"\n"}
        <Kw>from</Kw> fieldnote <Kw>import</Kw> Fieldnote{"\n\n"}
        fieldnote = Fieldnote(os.environ[<Str>&quot;FIELDNOTE_KEY&quot;</Str>]){"\n\n"}
        <Dim># Send one event when a plan changes</Dim>{"\n"}
        fieldnote.track({"\n"}
        {"    "}<Str>&quot;subscription.upgraded&quot;</Str>,{"\n"}
        {"    "}customer=<Str>&quot;cus_halcyon&quot;</Str>,{"\n"}
        {"    "}plan=<Str>&quot;enterprise&quot;</Str>,{"\n"}
        {"    "}mrr=<Kw>4800</Kw>,{"\n"}
        ){"\n"}
      </>
    ),
  },
  curl: {
    label: "cURL",
    install: "Nothing to install: call the API with your key",
    code: (
      <>
        curl https://api.fieldnote.app/v1/events \{"\n"}
        {"  "}-H <Str>&quot;Authorization: Bearer $FIELDNOTE_KEY&quot;</Str> \{"\n"}
        {"  "}-d <Str>&quot;type=subscription.upgraded&quot;</Str> \{"\n"}
        {"  "}-d <Str>&quot;customer=cus_halcyon&quot;</Str> \{"\n"}
        {"  "}-d <Str>&quot;plan=enterprise&quot;</Str> \{"\n"}
        {"  "}-d <Str>&quot;mrr=4800&quot;</Str>
      </>
    ),
  },
};

type Language = keyof typeof samples;

const steps = [
  { title: "Create a key", text: "Settings, then API keys. Keys are read-only unless you ask for more." },
  { title: "Install the library", text: "Or skip it and call the API from any language." },
  { title: "Send your first event", text: "It shows up on the dashboard within a minute." },
];

const guides = [
  { href: "/docs/quickstart", label: "Quickstart" },
  { href: "/docs/events", label: "Event reference" },
  { href: "/docs/api", label: "API reference" },
];

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function Install() {
  const [language, setLanguage] = useState<Language>("node");
  const [copied, setCopied] = useState(false);
  const sample = samples[language];

  const copy = (event: MouseEvent<HTMLElement>) => {
    const code = event.currentTarget.closest("[data-code]")?.querySelector("pre")?.textContent ?? "";
    navigator.clipboard?.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, () => {});
  };

  return (
    <Section lg>
      <Container itemsStretch>
        <Row xl itemsCenter tabletStack>
          <Col xl flex1 minW0 wFull>
            <Col>
              <SectionTitle xl className="text-balance">Send revenue events from your own app</SectionTitle>
              <Text lg secondary>
                Billing data covers most of it. For trials, usage and anything your billing system never sees, one call does the rest.
              </Text>
            </Col>
            <Col tag="ol" lg>
              {steps.map((s, i) => (
                <Row key={s.title} tag="li" itemsStart>
                  <Badge accent tabularNums>{i + 1}</Badge>
                  <Col xs noGap>
                    <Title sm tag="h3">{s.title}</Title>
                    <Text secondary>{s.text}</Text>
                  </Col>
                </Row>
              ))}
            </Col>
            <Row flexWrap>
              {guides.map((g) => <Link key={g.href} href={g.href}>{g.label}</Link>)}
            </Row>
          </Col>

          {/* A dark code window in both color modes: data-theme="dark" gives it the dark tokens */}
          <Card data-theme="dark" data-code="" flex1 minW0 wFull noPadding noGap shadow overflowHidden>
            <Row justifyBetween paddingX paddingY borderB>
              <SegmentedControl xs aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
                {(Object.keys(samples) as Language[]).map((l) => <SegmentedControlItem key={l} value={l}>{samples[l].label}</SegmentedControlItem>)}
              </SegmentedControl>
              <IconButton ghost secondary aria-label={copied ? "Copied" : "Copy code"} onClick={copy}>
                {copied ? <CheckIcon /> : <CopyIcon />}
              </IconButton>
            </Row>
            <Col padding overflowXAuto>
              <Text sm fontMono secondary>{language === "curl" ? sample.install : `$ ${sample.install}`}</Text>
              <Divider />
              <Text tag="pre" sm fontMono whitespacePre><code>{sample.code}</code></Text>
            </Col>
            <Row justifyBetween flexWrap paddingX paddingY borderT>
              <Text xs secondary>Events appear on the dashboard within a minute.</Text>
              <Badge success dot>Listening for events</Badge>
            </Row>
          </Card>
        </Row>
      </Container>
    </Section>
  );
}
