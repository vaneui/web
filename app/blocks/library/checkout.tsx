import { useState, type ReactNode } from "react";
import { Badge, Breadcrumb, BreadcrumbItem, Button, Card, Checkbox, Col, Container, Divider, Field, Grid2, Img, Input, Label, Link, Radio,
  RadioGroup, Row, Section, Text, Title } from "@vaneui/ui";

const shot = (file: string) => `/images/blocks/store/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const CardIcon = () => <Svg><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20M6 15h4" /></Svg>;
const LockIcon = () => <Svg size={14}><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg>;

/** The shop's mark: a small pot and the name */
function StoreLogo() {
  return (
    <Row sm>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <path d="M6 7h14l-1.6 13.2A3 3 0 0 1 15.4 23h-4.8a3 3 0 0 1-3-2.8z" fill="currentColor" />
        <path d="M4.5 7h17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <Text lg fontSemibold>Fernlow</Text>
    </Row>
  );
}

const deliveries = [
  { value: "standard", label: "Standard", time: "Arrives Thu, Dec 18 to Mon, Dec 22", price: 0 },
  { value: "express", label: "Express", time: "Arrives Tue, Dec 16", price: 14 },
  { value: "pickup", label: "Pick up at the Porto studio", time: "Ready tomorrow from 10 AM", price: 0 },
];
const items = [
  { name: "Morning mug", detail: "Sage, 350 ml", img: "mug-sage", qty: 2, price: 68 },
  { name: "Ramen bowl", detail: "Speckled sand", img: "bowl-sand", qty: 1, price: 42 },
  { name: "Bud vase", detail: "Terracotta", img: "vase-terracotta", qty: 1, price: 28 },
];
const SUBTOTAL = 138;
const money = (n: number) => `$${n.toFixed(2)}`;

export function Checkout() {
  const [delivery, setDelivery] = useState("standard");
  const [sameAddress, setSameAddress] = useState(true);
  const shipping = deliveries.find((d) => d.value === delivery)?.price ?? 0;
  const total = SUBTOTAL + 9 + shipping;

  return (
    <Section>
      <Container itemsStretch>
        <Row tabletStack itemsStart xl>
          <Col tag="form" xl flex1 minW0 tabletWFull onSubmit={(e) => e.preventDefault()}>
            <Col>
              <StoreLogo />
              <Breadcrumb>
                <BreadcrumbItem href="/cart">Cart</BreadcrumbItem>
                <BreadcrumbItem current>Details and payment</BreadcrumbItem>
                <BreadcrumbItem>Confirmation</BreadcrumbItem>
              </Breadcrumb>
            </Col>

            <Col tag="fieldset" minW0 aria-labelledby="contact-title">
              <Row justifyBetween>
                <Title id="contact-title" tag="h2">Contact</Title>
                <Text sm secondary>Have an account? <Link href="/signin">Sign in</Link></Text>
              </Row>
              <Field type="email" label="Email" name="email" autoComplete="email" placeholder="you@example.com"
                     description="Your receipt and tracking link go here." required />
              <Label row itemsCenter>
                <Checkbox name="news" />
                Tell me when a new glaze comes out of the kiln
              </Label>
            </Col>

            <Col tag="fieldset" minW0 aria-labelledby="address-title">
              <Title id="address-title" tag="h2">Shipping address</Title>
              <Grid2>
                <Field type="text" label="First name" name="firstName" autoComplete="given-name" required />
                <Field type="text" label="Last name" name="lastName" autoComplete="family-name" required />
              </Grid2>
              <Field type="text" label="Street and number" name="address" autoComplete="street-address" required />
              <Grid2>
                <Field type="text" label="Postal code" name="postalCode" autoComplete="postal-code" required />
                <Field type="text" label="City" name="city" autoComplete="address-level2" required />
              </Grid2>
              <Field select label="Country" name="country" defaultValue="PT" autoComplete="country">
                <option value="PT">Portugal</option>
                <option value="ES">Spain</option>
                <option value="FR">France</option>
                <option value="DE">Germany</option>
                <option value="NL">Netherlands</option>
              </Field>
            </Col>

            <Col tag="fieldset" minW0 aria-labelledby="delivery-title">
              <Title id="delivery-title" tag="h2">Delivery</Title>
              <RadioGroup name="delivery" value={delivery} onChange={(e) => setDelivery(e.target.value)} aria-labelledby="delivery-title" sm>
                {deliveries.map((d) => (
                  <Card key={d.value} tag="label" sm row justifyBetween itemsCenter cursorPointer strongBorder={d.value === delivery}>
                    <Row sm>
                      <Radio value={d.value} />
                      <Col noGap>
                        <Text sm fontMedium>{d.label}</Text>
                        <Text xs secondary>{d.time}</Text>
                      </Col>
                    </Row>
                    <Text sm fontMedium tabularNums>{d.price ? money(d.price) : "Free"}</Text>
                  </Card>
                ))}
              </RadioGroup>
            </Col>

            <Col tag="fieldset" minW0 aria-labelledby="payment-title">
              <Row justifyBetween>
                <Title id="payment-title" tag="h2">Payment</Title>
                <Row xs>
                  <Text tag="span" xs tertiary><LockIcon /></Text>
                  <Text xs tertiary>Encrypted, never stored</Text>
                </Row>
              </Row>
              <Field type="text" label="Card number" name="cardNumber" inputMode="numeric" autoComplete="cc-number"
                     placeholder="1234 1234 1234 1234" startSection={<CardIcon />} required />
              <Grid2>
                <Field type="text" label="Expiry date" name="expiry" autoComplete="cc-exp" placeholder="MM / YY" required />
                <Field type="text" label="Security code" name="cvc" inputMode="numeric" autoComplete="cc-csc" placeholder="3 digits" required />
              </Grid2>
              <Label row itemsCenter>
                <Checkbox name="sameAddress" checked={sameAddress} onChange={(e) => setSameAddress(e.target.checked)} />
                Billing address is the same as shipping
              </Label>
              {!sameAddress && (
                <Field type="text" label="Billing address" name="billingAddress" autoComplete="billing street-address" required />
              )}
            </Col>

            <Button type="submit" filled md wFull>Pay {money(total)}</Button>
          </Col>

          {/* The order, with a picture of each piece and its quantity */}
          <Card tag="section" aria-labelledby="order-title" lg sticky tabletWFull className="w-96">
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
              {[["Subtotal", money(SUBTOTAL)], ["Shipping", shipping ? money(shipping) : "Free"], ["Gift wrap", money(9)]].map(([label, value]) => (
                <Row key={label} justifyBetween>
                  <Text sm secondary>{label}</Text>
                  <Text sm tabularNums>{value}</Text>
                </Row>
              ))}
            </Col>
            <Divider />
            <Row justifyBetween itemsBaseline>
              <Text fontSemibold>Total</Text>
              <Text lg fontSemibold tabularNums>{money(total)}</Text>
            </Row>
            <Text xs tertiary>Prices include 23% VAT.</Text>
          </Card>
        </Row>
      </Container>
    </Section>
  );
}
