import { useEffect, useState } from "react";
import { Badge, Button, Card, Code, Col, Link, PageTitle, Row, Section, Spinner, Text, Title } from "@vaneui/ui";
import { Logo, Svg } from "./_shared";

const RetryIcon = () => <Svg size={14}><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7" /></Svg>;
const CopyIcon = () => <Svg size={14}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></Svg>;

const errorId = "7f3c-91ab-2e04";

const services = [
  { name: "Dashboard", status: "Degraded", ok: false },
  { name: "API", status: "Working", ok: true },
  { name: "Webhooks", status: "Working", ok: true },
  { name: "Billing sync", status: "Working", ok: true },
];

/** A server error page that stands on its own: what happened, a retry, the live status of each service and an error ID to quote */
export function ServerError() {
  const [retrying, setRetrying] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!retrying) return;
    const t = setTimeout(() => setRetrying(false), 1500);
    return () => clearTimeout(t);
  }, [retrying]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  const copy = () => {
    navigator.clipboard?.writeText(errorId);
    setCopied(true);
  };

  return (
    <Section tag="main" lg itemsCenter justifyBetween className="min-h-dvh">
      <Row sm>
        <Logo />
        <Text lg fontSemibold>Fieldnote</Text>
      </Row>

      <Col xl itemsCenter wFull className="max-w-lg">
        <Col itemsCenter>
          <Text fontMono fontSemibold danger>Error 500</Text>
          <PageTitle textCenter className="text-balance">Something went wrong on our side</PageTitle>
          <Text lg secondary textCenter className="text-balance">
            Your data is safe and nothing was lost. We have been alerted and are already looking into it.
          </Text>
        </Col>

        <Row justifyCenter mobileStack itemsStretch wFull>
          <Button md filled mobileWFull disabled={retrying} onClick={() => setRetrying(true)}>
            {retrying ? <Spinner xs aria-label="Trying again" /> : <RetryIcon />}
            {retrying ? "Trying again" : "Try again"}
          </Button>
          <Button md mobileWFull href="/status">See the status page</Button>
        </Row>

        <Card wFull>
          <Row justifyBetween>
            <Title tag="h2" sm>Fieldnote status</Title>
            <Text xs secondary>Updated 2 minutes ago</Text>
          </Row>
          <Col tag="ul" noGap divided>
            {services.map((s) => (
              <Row key={s.name} tag="li" sm paddingY justifyBetween>
                <Text sm>{s.name}</Text>
                <Badge dot success={s.ok} warning={!s.ok}>{s.status}</Badge>
              </Row>
            ))}
          </Col>
          <Text sm secondary>
            Dashboard slowdown since 09:32 UTC. <Link href="/status/incidents/412">Follow the incident</Link>
          </Text>
        </Card>

        <Row sm justifyCenter flexWrap>
          <Text sm secondary>Error ID <Code>{errorId}</Code></Text>
          <Button xs ghost secondary onClick={copy}>
            <CopyIcon /> {copied ? "Copied" : "Copy"}
          </Button>
        </Row>
      </Col>

      <Row sm flexWrap justifyCenter>
        <Text xs tertiary>© 2026 Fieldnote, Inc.</Text>
        <Link href="mailto:support@fieldnote.app" xs secondary noUnderline>support@fieldnote.app</Link>
      </Row>
    </Section>
  );
}
