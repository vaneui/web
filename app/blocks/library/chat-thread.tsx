import { Avatar, Button, Card, Chip, Col, Container, IconButton, Row, Section, Text, type SectionProps } from "@vaneui/ui";
import { Logo, Svg, TicketIcon } from "./_shared";
import { MrrByPlan } from "./mrr-by-plan";
import { LostAccounts } from "./lost-accounts";

const CopyIcon = () => <Svg><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></Svg>;
const ThumbIcon = () => <Svg><path d="M7 11v9H4v-9zM7 11l4-8a2 2 0 0 1 3 2l-1 4h6a2 2 0 0 1 2 2l-2 7a2 2 0 0 1-2 2H7" /></Svg>;
const RetryIcon = () => <Svg><path d="M20 11a8 8 0 1 0-2 6M20 4v7h-7" /></Svg>;
const SourceIcon = () => <Svg size={14}><path d="M3 20h18M6 16v-5M11 16V6M16 16v-8" /></Svg>;
const SaveIcon = () => <Svg size={14}><path d="M6 3h12v18l-6-4-6 4z" /></Svg>;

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
                <Chip sm href="/reports/mrr-movement"><SourceIcon /> MRR movement report</Chip>
                <Chip sm href="/customers?status=cancelled"><SourceIcon /> Stripe cancellations</Chip>
                <Chip sm href="/support?tag=exports"><TicketIcon /> 14 support tickets</Chip>
              </Row>

              <Row justifyBetween flexWrap>
                <Row xs>
                  <IconButton ghost secondary aria-label="Copy the answer"><CopyIcon /></IconButton>
                  <IconButton ghost secondary aria-label="Good answer"><ThumbIcon /></IconButton>
                  <IconButton ghost secondary aria-label="Answer again"><RetryIcon /></IconButton>
                </Row>
                <Button><SaveIcon /> Save as a report</Button>
              </Row>

              <Col sm>
                <Text xs secondary>Ask next</Text>
                <Row sm flexWrap>
                  <Chip tag="button" type="button" cursorPointer focusVisible>Which accounts look at risk now?</Chip>
                  <Chip tag="button" type="button" cursorPointer focusVisible>Compare with November last year</Chip>
                </Row>
              </Col>
            </Col>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
