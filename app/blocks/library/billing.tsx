import { Button, Col, Container, Row, Stack, Text, Title } from "@vaneui/ui";
import { InvoicesTable } from "./invoices-table";
import { PaymentMethodCard } from "./payment-method";
import { PlanUsageCard } from "./plan-usage";
import { Svg } from "./_shared";

export function Billing() {
  return (
    <Col noGap secondary className="min-h-dvh">
      <Container tag="main" primary transparent itemsStretch>
        <Stack lg flexNoWrap>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Billing</Title>
              <Text secondary>The plan, usage and invoices of the Growth team workspace.</Text>
            </Col>
            <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Download all invoices</Button>
          </Row>

          <Row itemsStretch tabletStack>
            <PlanUsageCard flex1 minW0 />

            <PaymentMethodCard tabletWFull className="w-[360px]" />
          </Row>

          <InvoicesTable />
        </Stack>
      </Container>
    </Col>
  );
}
