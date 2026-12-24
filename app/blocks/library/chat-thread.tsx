import { Avatar, Button, Card, Chip, Col, Container, IconButton, Row, Section, Text, type SectionProps } from "@vaneui/ui";
import { Bookmark, ChartColumn, Copy, RotateCw, ThumbsUp, Ticket } from "lucide-react";
import { Logo } from "./_shared";
import { MrrByPlan } from "./mrr-by-plan";
import { LostAccounts } from "./lost-accounts";


/** A question and the assistant's answer: a short read, a chart, the accounts behind it, sources and what to ask next */
export function ChatThread(props: SectionProps) {
  return (
    <Section tag="main" {...props}>
      <Container>
        <Col xl wFull className="max-w-3xl">
          {/* The question */}
          <Row justifyEnd itemsStart sm>
            <Card sm secondary className="max-w-lg">
              <Text>Why did MRR drop in November? Break it down by plan.</Text>
            </Card>
            <Avatar sm src="/images/avatars/ana-diaz.svg" name="Ana Diaz" alt="" />
          </Row>

          {/* The answer: a short read, a chart, the accounts behind it and where it came from */}
          <Row itemsStart>
            <Logo size={32} />
            <Col flex1 minW0>
              <Text>
                MRR fell by <Text tag="span" fontSemibold tabularNums>$6,480 (6.2%)</Text> in November. Starter and Pro grew, but three Business
                accounts cancelled in the same week and took $9,820 with them.
              </Text>

              <MrrByPlan />

              <LostAccounts />

              <Text>
                Without them MRR would have grown 3.1%. Brightwave opened four support tickets about CSV exports in October, so it is worth
                checking which other accounts are stuck on the same thing.
              </Text>

              <Row xs flexWrap>
                <Text xs secondary>Sources</Text>
                <Chip sm href="/reports/mrr-movement"><ChartColumn size={14} /> MRR movement report</Chip>
                <Chip sm href="/customers?status=cancelled"><ChartColumn size={14} /> Stripe cancellations</Chip>
                <Chip sm href="/support?tag=exports"><Ticket size={14} /> 14 support tickets</Chip>
              </Row>

              <Row justifyBetween flexWrap>
                <Row xs>
                  <IconButton ghost secondary aria-label="Copy the answer"><Copy size={16} /></IconButton>
                  <IconButton ghost secondary aria-label="Good answer"><ThumbsUp size={16} /></IconButton>
                  <IconButton ghost secondary aria-label="Answer again"><RotateCw size={16} /></IconButton>
                </Row>
                <Button><Bookmark size={14} /> Save as a report</Button>
              </Row>

              <Col sm>
                <Text xs secondary>Ask next</Text>
                <Row sm flexWrap>
                  <Chip tag="button" cursorPointer focusVisible>Which accounts look at risk now?</Chip>
                  <Chip tag="button" cursorPointer focusVisible>Compare with November last year</Chip>
                </Row>
              </Col>
            </Col>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
