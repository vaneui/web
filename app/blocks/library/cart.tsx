import { useState } from "react";
import { Button, Card, Checkbox, Col, Container, IconButton, Img, Label, Link, PageTitle, Row, Section, Text, Title } from "@vaneui/ui";
import { Gift, Minus, Plus } from "lucide-react";
import { money, shot } from "./_store";
import { FREE_SHIPPING, FreeShipping } from "./free-shipping";
import { CartSummary } from "./cart-summary";

const initialItems = [
  { id: "mug", name: "Morning mug", options: "Terracotta, 350 ml", img: "mug-terracotta", price: 34, qty: 2, stock: "In stock" },
  { id: "bowl", name: "Ramen bowl", options: "Tenmoku, 1 l", img: "bowl-tenmoku", price: 42, qty: 1, stock: "In stock" },
  { id: "vase", name: "Bud vase", options: "Moss, 18 cm", img: "vase-moss", price: 28, qty: 1, stock: "Only 3 left" },
];

export function Cart() {
  const [items, setItems] = useState(initialItems);
  const change = (id: string, by: number) =>
    setItems((list) => list.map((it) => (it.id === id ? { ...it, qty: Math.max(1, it.qty + by) } : it)));
  const remove = (id: string) => setItems((list) => list.filter((it) => it.id !== id));

  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const count = items.reduce((sum, it) => sum + it.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : 9;

  return (
    <Section>
      <Container itemsStretch>
        <Col lg>
          <Row justifyBetween flexWrap className="items-baseline-last">
            <Col xs noGap>
              <PageTitle>Your cart</PageTitle>
              <Text secondary tabularNums>{count} {count === 1 ? "piece" : "pieces"}, ships from Porto</Text>
            </Col>
            <Link href="/shop" sm>Keep shopping</Link>
          </Row>

          <Row tabletStack itemsStart xl>
            <Col lg flex1 minW0 tabletWFull>
              <FreeShipping subtotal={subtotal} />

              <Col as="ul" noGap aria-label="Items in your cart">
                {items.map((it, i) => (
                  <Row key={it.id} as="li" itemsStart lg paddingY borderT={i > 0}>
                    <Img src={shot(it.img)} width={800} height={800} aspectSquare noShrink alt="" className="w-28 max-mobile:w-20" />
                    <Col sm flex1 minW0>
                      <Row justifyBetween itemsBaseline>
                        <Col noGap minW0>
                          <Title as="h2">{it.name}</Title>
                          <Text sm secondary>{it.options}</Text>
                        </Col>
                        <Text fontSemibold tabularNums>{money(it.price * it.qty)}</Text>
                      </Row>
                      <Text xs success={it.stock === "In stock"} warning={it.stock !== "In stock"}>{it.stock}</Text>
                      <Row justifyBetween>
                        <Card sm noPadding row itemsCenter noGap role="group" aria-label={`Quantity of ${it.name}`}>
                          <IconButton ghost secondary aria-label="One less" disabled={it.qty <= 1} onClick={() => change(it.id, -1)}>
                            <Minus size={14} />
                          </IconButton>
                          <Text as="output" sm textCenter tabularNums className="w-7">{it.qty}</Text>
                          <IconButton ghost secondary aria-label="One more" onClick={() => change(it.id, 1)}><Plus size={14} /></IconButton>
                        </Card>
                        <Button ghost secondary aria-label={`Remove ${it.name}`} onClick={() => remove(it.id)}>Remove</Button>
                      </Row>
                    </Col>
                  </Row>
                ))}
                {items.length === 0 && (
                  <Text as="li" secondary>Your cart is empty. <Link href="/shop">Find something you like</Link>.</Text>
                )}
              </Col>

              <Card sm>
                <Label row>
                  <Checkbox name="gift" />
                  <Text as="span" secondary><Gift size={16} /></Text>
                  It&apos;s a gift: hide the prices and add a handwritten note
                </Label>
              </Card>
            </Col>

            <CartSummary subtotal={subtotal} shipping={shipping} sticky tabletWFull className="w-96" />
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
