import { useState, type ReactNode } from "react";
import { Button, Card, Checkbox, Col, Container, Divider, IconButton, Img, Input, Label, Link, PageTitle, Progress, Row, Section,
  Text, Title } from "@vaneui/ui";

const shot = (file: string) => `/images/blocks/store/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const MinusIcon = () => <Svg size={14}><path d="M5 12h14" /></Svg>;
const PlusIcon = () => <Svg size={14}><path d="M12 5v14M5 12h14" /></Svg>;
const TruckIcon = () => <Svg><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" /></Svg>;
const LockIcon = () => <Svg size={14}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>;
const GiftIcon = () => <Svg><path d="M3 9h18v4H3zM5 13h14v8H5zM12 9v12M12 9c-2-4-6-4-6-1.5S9 9 12 9zM12 9c2-4 6-4 6-1.5S15 9 12 9z" /></Svg>;

const FREE_SHIPPING = 150;
const initialItems = [
  { id: "mug", name: "Morning mug", options: "Sage, 350 ml", img: "mug-sage", price: 34, qty: 2, stock: "In stock" },
  { id: "bowl", name: "Ramen bowl", options: "Speckled sand, 1 l", img: "bowl-sand", price: 42, qty: 1, stock: "In stock" },
  { id: "vase", name: "Bud vase", options: "Terracotta, 18 cm", img: "vase-terracotta", price: 28, qty: 1, stock: "Only 3 left" },
];
const money = (n: number) => `$${n.toFixed(2)}`;

export function Cart() {
  const [items, setItems] = useState(initialItems);
  const change = (id: string, by: number) =>
    setItems((list) => list.map((it) => (it.id === id ? { ...it, qty: Math.max(1, it.qty + by) } : it)));
  const remove = (id: string) => setItems((list) => list.filter((it) => it.id !== id));

  const subtotal = items.reduce((sum, it) => sum + it.price * it.qty, 0);
  const count = items.reduce((sum, it) => sum + it.qty, 0);
  const shipping = subtotal >= FREE_SHIPPING || subtotal === 0 ? 0 : 9;
  const tax = subtotal * 0.23;
  const left = FREE_SHIPPING - subtotal;

  return (
    <Section>
      <Container itemsStretch>
        <Col lg>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <PageTitle>Your cart</PageTitle>
              <Text secondary tabularNums>{count} {count === 1 ? "piece" : "pieces"}, ships from Porto</Text>
            </Col>
            <Link href="/shop" sm>Keep shopping</Link>
          </Row>

          <Row tabletStack itemsStart xl>
            <Col lg flex1 minW0 tabletWFull>
              {/* How far the cart is from free shipping */}
              <Card sm>
                <Row sm>
                  <Text tag="span" secondary><TruckIcon /></Text>
                  <Text sm aria-live="polite">
                    {left > 0
                      ? <>Add <Text tag="span" sm fontSemibold tabularNums>{money(left)}</Text> more for free shipping.</>
                      : <>Your order ships free.</>}
                  </Text>
                </Row>
                <Progress sm accent value={Math.min(subtotal, FREE_SHIPPING)} max={FREE_SHIPPING} aria-label="Progress to free shipping" />
              </Card>

              <Col tag="ul" noGap aria-label="Items in your cart">
                {items.map((it, i) => (
                  <Row key={it.id} tag="li" itemsStart lg paddingY borderT={i > 0}>
                    <Img src={shot(it.img)} width={800} height={800} aspectSquare noShrink alt="" className="w-28 max-mobile:w-20" />
                    <Col sm flex1 minW0>
                      <Row justifyBetween itemsStart>
                        <Col noGap minW0>
                          <Title tag="h2">{it.name}</Title>
                          <Text sm secondary>{it.options}</Text>
                        </Col>
                        <Text fontSemibold tabularNums>{money(it.price * it.qty)}</Text>
                      </Row>
                      <Text xs success={it.stock === "In stock"} warning={it.stock !== "In stock"}>{it.stock}</Text>
                      <Row justifyBetween>
                        <Card sm noPadding row itemsCenter noGap role="group" aria-label={`Quantity of ${it.name}`}>
                          <IconButton type="button" ghost secondary aria-label="One less" disabled={it.qty <= 1} onClick={() => change(it.id, -1)}>
                            <MinusIcon />
                          </IconButton>
                          <Text tag="output" sm textCenter tabularNums className="w-7">{it.qty}</Text>
                          <IconButton type="button" ghost secondary aria-label="One more" onClick={() => change(it.id, 1)}><PlusIcon /></IconButton>
                        </Card>
                        <Button type="button" ghost secondary aria-label={`Remove ${it.name}`} onClick={() => remove(it.id)}>Remove</Button>
                      </Row>
                    </Col>
                  </Row>
                ))}
                {items.length === 0 && (
                  <Text tag="li" secondary>Your cart is empty. <Link href="/shop">Find something you like</Link>.</Text>
                )}
              </Col>

              <Card sm>
                <Label row itemsStart>
                  <Checkbox name="gift" />
                  <Text tag="span" secondary><GiftIcon /></Text>
                  It&apos;s a gift: hide the prices and add a handwritten note
                </Label>
              </Card>
            </Col>

            <Card tag="section" aria-labelledby="summary-title" lg sticky tabletWFull className="w-96">
              <Title id="summary-title" tag="h2">Order summary</Title>
              <Col sm>
                {[["Subtotal", money(subtotal)], ["Shipping", shipping ? money(shipping) : "Free"], ["VAT, included", money(tax)]].map(([label, value]) => (
                  <Row key={label} justifyBetween>
                    <Text sm secondary>{label}</Text>
                    <Text sm tabularNums>{value}</Text>
                  </Row>
                ))}
              </Col>
              <Input aria-label="Discount code" placeholder="Discount code" endSection={<Button type="button" xs ghost>Apply</Button>} />
              <Divider />
              <Row justifyBetween itemsBaseline>
                <Text fontSemibold>Total</Text>
                <Text lg fontSemibold tabularNums>{money(subtotal + shipping)}</Text>
              </Row>
              <Button href="/checkout" filled md wFull>Check out</Button>
              <Row xs justifyCenter>
                <Text tag="span" xs tertiary><LockIcon /></Text>
                <Text xs tertiary>Secure checkout. Free returns within 30 days.</Text>
              </Row>
            </Card>
          </Row>
        </Col>
      </Container>
    </Section>
  );
}
