import { useState } from "react";
import { Col, Container, Row, Section } from "@vaneui/ui";
import { SetupChecklist } from "./setup-checklist";
import { BookCall } from "./book-call";
import { ProductTour } from "./product-tour";

export function OnboardingChecklist() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <Section>
      <Container itemsStretch>
        <Row itemsStart lg tabletStack>
          <SetupChecklist flex1 minW0 tabletWFull onDismiss={() => setDismissed(true)} />

          <Col tabletWFull className="w-80">
            <BookCall />
            <ProductTour />
          </Col>
        </Row>
      </Container>
    </Section>
  );
}
