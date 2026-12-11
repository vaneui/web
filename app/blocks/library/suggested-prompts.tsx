import { useState } from "react";
import { Card, Chip, Col, Container, Grid2, IconButton, Link, PageTitle, Row, Section, Text, Textarea, Title } from "@vaneui/ui";
import { Logo, Svg } from "./_shared";
import { prompts, StarterPrompt } from "./starter-prompt";
import { WhatMoved } from "./what-moved";

const SendIcon = () => <Svg><path d="M12 19V5M6 11l6-6 6 6" /></Svg>;
const ClipIcon = () => <Svg><path d="m21 12-8.5 8.5a5 5 0 0 1-7-7L14 5a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L15 8" /></Svg>;
const ChatIcon = () => <Svg size={14}><path d="M4 5h16v11H8l-4 4z" /></Svg>;

const sources = ["Stripe", "Support tickets", "CRM notes"];

const recent = [
  { title: "Why did Brightwave cancel?", when: "Yesterday" },
  { title: "NRR by plan, last 4 quarters", when: "Mon" },
  { title: "Customers on annual plans renewing in January", when: "Dec 4" },
];

export function SuggestedPrompts() {
  const [on, setOn] = useState(["Stripe", "Support tickets"]);
  const toggle = (s: string) => setOn((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));

  return (
    <Section tag="main" justifyCenter className="min-h-dvh">
      <Container>
        <Col xl wFull className="max-w-3xl">
          <Col itemsCenter>
            <Logo size={44} />
            <Col xs itemsCenter>
              <PageTitle textCenter>Good morning, Ana</PageTitle>
              <Text lg secondary textCenter>Here is what moved since Friday. What should we look into?</Text>
            </Col>
          </Col>

          {/* Three numbers that changed, so the first question has a starting point */}
          <WhatMoved />

          <Card tag="form" onSubmit={(e) => e.preventDefault()} shadow>
            <Textarea autosize rows={2} noBorder noInsetRing transparent aria-label="Message"
                      placeholder="Ask about revenue, customers or churn" />
            <Row justifyBetween itemsEnd>
              <Row xs flexWrap role="group" aria-label="Sources to search">
                <IconButton type="button" ghost secondary aria-label="Attach a file"><ClipIcon /></IconButton>
                {sources.map((s) => (
                  <Chip key={s} tag="button" type="button" sm cursorPointer focusVisible accent={on.includes(s)} aria-pressed={on.includes(s)}
                        onClick={() => toggle(s)}>{s}</Chip>
                ))}
              </Row>
              <IconButton type="submit" filled aria-label="Send"><SendIcon /></IconButton>
            </Row>
          </Card>

          <Grid2 sm>
            {prompts.map((p) => <StarterPrompt key={p.title} prompt={p} />)}
          </Grid2>

          <Col sm>
            <Row justifyBetween>
              <Title tag="h2" sm>Recent chats</Title>
              <Link href="/ask/history" sm>See all</Link>
            </Row>
            <Col tag="ul" noGap>
              {recent.map((r) => (
                <Row key={r.title} tag="li" justifyBetween paddingY borderT>
                  <Row sm minW0>
                    <Text tag="span" tertiary><ChatIcon /></Text>
                    <Link href="/ask/chat" sm primary noUnderline truncate>{r.title}</Link>
                  </Row>
                  <Text xs tertiary whitespaceNowrap>{r.when}</Text>
                </Row>
              ))}
            </Col>
          </Col>
        </Col>
      </Container>
    </Section>
  );
}
