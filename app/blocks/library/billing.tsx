import { Button, Col, Container, Row, Stack, Text, Title } from "@vaneui/ui";
import { Download } from "lucide-react";
import { InvoicesTable } from "./invoices-table";
import { PaymentMethodCard } from "./payment-method";
import { PlanUsageCard } from "./plan-usage";

export function Billing() {
  return (
    <Col noGap secondary minHDvh>
      <Container tag="main" primary transparent itemsStretch>
        <Stack lg flexNoWrap>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Billing</Title>
              <Text secondary>The plan, usage and invoices of the Growth team workspace.</Text>
            </Col>
            <Button secondary><Download size={15} /> Download all invoices</Button>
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
