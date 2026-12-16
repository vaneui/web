import { useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { Badge, Card, Col, Divider, IconButton, Row, SegmentedControl, SegmentedControlItem, Text, type CardProps } from "@vaneui/ui";

// Token colors for the code sample, from the theme's text colors
const Kw = ({ children }: { children: ReactNode }) => <Text tag="span" accent fontMono inheritSize>{children}</Text>;
const Str = ({ children }: { children: ReactNode }) => <Text tag="span" success fontMono inheritSize>{children}</Text>;
const Dim = ({ children }: { children: ReactNode }) => <Text tag="span" secondary fontMono inheritSize>{children}</Text>;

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

/** A code sample with a language switch and a copy button, dark in both color modes */
export function CodeWindow(props: CardProps) {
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

  // data-theme="dark" gives the window the dark tokens in both color modes
  return (
    <Card data-theme="dark" data-code="" noPadding noGap shadow overflowHidden {...props}>
      <Row sm justifyBetween padding borderB>
        <SegmentedControl xs aria-label="Language" value={language} onChange={(e) => setLanguage(e.target.value as Language)}>
          {(Object.keys(samples) as Language[]).map((l) => <SegmentedControlItem key={l} value={l}>{samples[l].label}</SegmentedControlItem>)}
        </SegmentedControl>
        <IconButton ghost secondary aria-label={copied ? "Copied" : "Copy code"} onClick={copy}>
          {copied ? <CheckIcon /> : <CopyIcon />}
        </IconButton>
      </Row>
      {/* A long line scrolls inside the window; the tab stop lets a keyboard scroll it */}
      <Col padding overflowXAuto tabIndex={0} role="region" aria-label={`${sample.label} code`}>
        <Text sm fontMono secondary>{language === "curl" ? sample.install : `$ ${sample.install}`}</Text>
        <Divider />
        <Text tag="pre" sm fontMono whitespacePre><code>{sample.code}</code></Text>
      </Col>
      <Row sm justifyBetween flexWrap padding borderT>
        <Text xs secondary>Events appear on the dashboard within a minute.</Text>
        <Badge success dot>Listening for events</Badge>
      </Row>
    </Card>
  );
}
