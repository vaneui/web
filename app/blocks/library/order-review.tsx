import { Badge, Button, Card, Col, Divider, Img, Input, Row, Text, Title, type CardProps } from "@vaneui/ui";
import { money, shot } from "./_store";

const items = [
  { name: "Morning mug", detail: "Sage, 350 ml", img: "mug-sage", qty: 2, price: 68 },
  { name: "Ramen bowl", detail: "Speckled sand", img: "bowl-sand", qty: 1, price: 42 },
  { name: "Bud vase", detail: "Terracotta", img: "vase-terracotta", qty: 1, price: 28 },
];
export const SUBTOTAL = 138;
export const GIFT_WRAP = 9;

/** The order at checkout: a picture of each piece with its quantity, a discount code and the totals */
export function OrderReview({ shipping = 0, ...props }: { shipping?: number } & CardProps) {
  return (
    <Card tag="section" aria-labelledby="order-title" lg {...props}>
      <Title id="order-title" tag="h2">Your order</Title>
      <Col tag="ul">
        {items.map((it) => (
          <Row key={it.name} tag="li">
            <Col relative noGap noShrink>
              <Img src={shot(it.img)} width={800} height={800} aspectSquare alt="" className="w-16" />
              <Badge xs filled absolute pill className="-top-2 -right-2" aria-label={`Quantity ${it.qty}`}>{it.qty}</Badge>
            </Col>
            <Col noGap flex1 minW0>
              <Text sm fontMedium>{it.name}</Text>
              <Text xs secondary>{it.detail}</Text>
            </Col>
            <Text sm tabularNums>{money(it.price)}</Text>
          </Row>
        ))}
      </Col>
      <Row sm>
        <Input aria-label="Discount code" placeholder="Discount code" />
        <Button type="button">Apply</Button>
      </Row>
      <Divider />
      <Col sm>
        {[["Subtotal", money(SUBTOTAL)], ["Shipping", shipping ? money(shipping) : "Free"], ["Gift wrap", money(GIFT_WRAP)]].map(([label, value]) => (
          <Row key={label} justifyBetween>
            <Text sm secondary>{label}</Text>
            <Text sm tabularNums>{value}</Text>
          </Row>
        ))}
      </Col>
      <Divider />
      <Row justifyBetween itemsBaseline>
        <Text fontSemibold>Total</Text>
        <Text lg fontSemibold tabularNums>{money(SUBTOTAL + GIFT_WRAP + shipping)}</Text>
      </Row>
      <Text xs tertiary>Prices include 23% VAT.</Text>
    </Card>
  );
}
