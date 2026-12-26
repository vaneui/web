import { useState } from "react";
import { Card, Chip, Col, Container, Grid2, IconButton, Link, PageTitle, Row, Section, Text, Textarea, Title } from "@vaneui/ui";
import { ArrowUp, MessageSquare, Paperclip } from "lucide-react";
import { Logo } from "./_shared";
import { prompts, StarterPrompt } from "./starter-prompt";
import { WhatMoved } from "./what-moved";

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
    <Section as="main" justifyCenter minHDvh>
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

          <Card as="form" onSubmit={(e) => e.preventDefault()} shadow>
            <Textarea autosize rows={2} noBorder noInsetRing transparent aria-label="Message"
                      placeholder="Ask about revenue, customers or churn" />
            <Row justifyBetween itemsEnd>
              <Row xs flexWrap role="group" aria-label="Sources to search">
                <IconButton type="button" ghost secondary aria-label="Attach a file"><Paperclip size={16} /></IconButton>
                {sources.map((s) => (
                  <Chip key={s} as="button" type="button" sm cursorPointer focusVisible accent={on.includes(s)} aria-pressed={on.includes(s)}
                        onClick={() => toggle(s)}>{s}</Chip>
                ))}
              </Row>
              <IconButton type="submit" filled aria-label="Send"><ArrowUp size={16} /></IconButton>
            </Row>
          </Card>

          <Grid2 sm>
            {prompts.map((p) => <StarterPrompt key={p.title} prompt={p} />)}
          </Grid2>

          <Col sm>
            <Row justifyBetween>
              <Title as="h2" sm>Recent chats</Title>
              <Link href="/ask/history" sm>See all</Link>
            </Row>
            <Col as="ul" noGap>
              {recent.map((r) => (
                <Row key={r.title} as="li" gapSm paddingY borderT>
                  <Text as="span" tertiary><MessageSquare size={14} /></Text>
                  <Row flex1 justifyBetween itemsBaseline minW0>
                    <Link href="/ask/chat" sm primary noUnderline truncate>{r.title}</Link>
                    <Text xs tertiary whitespaceNowrap>{r.when}</Text>
                  </Row>
                </Row>
              ))}
            </Col>
          </Col>
        </Col>
      </Container>
    </Section>
  );
}
