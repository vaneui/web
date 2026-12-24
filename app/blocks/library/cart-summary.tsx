import { Button, Card, Col, Divider, Input, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { Lock } from "lucide-react";
import { money } from "./_store";

/** The cart's totals, a discount code and the button to check out; VAT is included in the prices */
export function CartSummary({ subtotal = 138, shipping = 9, ...props }: { subtotal?: number; shipping?: number } & CardProps) {
  // Prices include 23% VAT, so the VAT in a price is 23/123 of it, not 23% of it
  const tax = (subtotal * 23) / 123;
  return (
    <Card tag="section" aria-labelledby="summary-title" lg {...props}>
      <Title id="summary-title" tag="h2">Order summary</Title>
      <Col sm>
        {[["Subtotal", money(subtotal)], ["Shipping", shipping ? money(shipping) : "Free"], ["VAT, included", money(tax)]].map(([label, value]) => (
          <Row key={label} justifyBetween>
            <Text sm secondary>{label}</Text>
            <Text sm tabularNums>{value}</Text>
          </Row>
        ))}
      </Col>
      <Input aria-label="Discount code" placeholder="Discount code" endSection={<Button xs ghost>Apply</Button>} />
      <Divider />
      <Row justifyBetween itemsBaseline>
        <Text fontSemibold>Total</Text>
        <Text lg fontSemibold tabularNums>{money(subtotal + shipping)}</Text>
      </Row>
      <Button href="/checkout" filled md wFull>Check out</Button>
      <Row xs justifyCenter>
        <Text tag="span" xs tertiary><Lock size={14} /></Text>
        <Text xs tertiary>Secure checkout. Free returns within 30 days.</Text>
      </Row>
    </Card>
  );
}
