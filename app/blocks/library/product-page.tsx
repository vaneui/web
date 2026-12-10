import { useState, type ReactNode } from "react";
import { Accordion, AccordionItem, Breadcrumb, BreadcrumbItem, Button, Card, Col, Container, Grid4, IconButton, Img, Link,
  PageTitle, Radio, RadioGroup, Row, Section, SegmentedControl, SegmentedControlItem, Text, Title } from "@vaneui/ui";

// One accent hue: the library's accent fill, or your --seed-accent.
const ACCENT = "var(--seed-accent, var(--color-bg-filled-accent))";
const shot = (file: string) => `/images/blocks/store/${file}.svg`;

function Svg({ size = 16, children }: { size?: number; children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const HeartIcon = () => <Svg size={18}><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z" /></Svg>;
const MinusIcon = () => <Svg><path d="M5 12h14" /></Svg>;
const PlusIcon = () => <Svg><path d="M12 5v14M5 12h14" /></Svg>;
const TruckIcon = () => <Svg><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7M7.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17.5 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" /></Svg>;
const ReturnIcon = () => <Svg><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" /></Svg>;
const SparkIcon = () => <Svg><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6" /></Svg>;

function Stars() {
  return (
    <Row xs noGap>
      {[0, 1, 2, 3, 4].map((i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" style={{ fill: ACCENT }} />
        </svg>
      ))}
    </Row>
  );
}

const views = [
  { id: "", label: "Front" },
  { id: "-handle", label: "Handle" },
  { id: "-glaze", label: "Glaze up close" },
  { id: "-coffee", label: "With coffee" },
];
const colors = [
  { value: "sage", label: "Sage", hex: "#97ad96" },
  { value: "sand", label: "Sand", hex: "#d8c6a6" },
  { value: "slate", label: "Slate", hex: "#5d6f82" },
];
const related = [
  { name: "Ramen bowl", href: "/shop/ramen-bowl", img: "bowl-sand", price: "$42" },
  { name: "Dinner plate", href: "/shop/dinner-plate", img: "plate-cream", price: "$38" },
  { name: "Tumbler pair", href: "/shop/tumbler-pair", img: "tumblers-ink", price: "$48" },
  { name: "Low teapot", href: "/shop/low-teapot", img: "teapot-celadon", price: "$88" },
];

export function ProductPage() {
  const [view, setView] = useState(0);
  const [color, setColor] = useState("sage");
  const [qty, setQty] = useState(1);
  const [saved, setSaved] = useState(false);
  const colorLabel = colors.find((c) => c.value === color)?.label ?? "";

  return (
    <Section>
      <Container itemsStretch>
        <Col xl>
          <Breadcrumb>
            <BreadcrumbItem href="/shop">Shop</BreadcrumbItem>
            <BreadcrumbItem href="/shop/mugs-and-cups">Mugs and cups</BreadcrumbItem>
            <BreadcrumbItem>Morning mug</BreadcrumbItem>
          </Breadcrumb>

          <Row tabletStack itemsStart xl>
            {/* The gallery: one big picture and a thumbnail per view, in the picked glaze */}
            <Col flex1 minW0 tabletWFull>
              <Img src={shot(`mug-${color}${views[view].id}`)} width={800} height={800} wFull aspectSquare
                   alt={`Morning mug in ${colorLabel.toLowerCase()}, ${views[view].label.toLowerCase()}`} />
              <Grid4 sm className="max-tablet:grid-cols-4 max-mobile:grid-cols-4">
                {views.map((v, i) => (
                  <Card key={v.id} tag="button" type="button" noPadding overflowHidden cursorPointer focusVisible strongBorder={i === view}
                        aria-pressed={i === view} aria-label={`Show ${v.label.toLowerCase()}`} onClick={() => setView(i)}>
                    <Img src={shot(`mug-${color}${v.id}`)} width={800} height={800} wFull aspectSquare sharp alt="" />
                  </Card>
                ))}
              </Grid4>
            </Col>

            <Col tag="form" lg flex1 minW0 tabletWFull onSubmit={(e) => e.preventDefault()}>
              <Col sm>
                <Text sm fontMedium secondary>Fernlow, made in Porto</Text>
                <PageTitle>Morning mug</PageTitle>
                <Row sm flexWrap>
                  <Stars />
                  <Text sm secondary><Link href="#reviews" secondary>4.9 from 212 reviews</Link></Text>
                </Row>
              </Col>
              <Row itemsBaseline sm flexWrap>
                <Text xl fontSemibold tabularNums>$34</Text>
                <Text sm secondary>Free shipping from $150</Text>
              </Row>
              <Text secondary>
                A straight mug with room for a long coffee. The glaze stops short of the foot, so you feel the raw speckled clay in your hand.
              </Text>

              <Col sm>
                <Text sm fontMedium id="glaze-label">Glaze: {colorLabel}</Text>
                <RadioGroup name="glaze" value={color} onChange={(e) => setColor(e.target.value)} aria-labelledby="glaze-label" row flexWrap>
                  {colors.map((c) => (
                    <Card key={c.value} tag="label" sm row itemsCenter cursorPointer strongBorder={c.value === color}>
                      <Radio value={c.value} />
                      <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                        <circle cx="9" cy="9" r="8" fill={c.hex} stroke="currentColor" strokeOpacity="0.2" />
                      </svg>
                      <Text tag="span" sm>{c.label}</Text>
                    </Card>
                  ))}
                </RadioGroup>
              </Col>

              <Col sm>
                <Row justifyBetween>
                  <Text sm fontMedium id="size-label">Size</Text>
                  <Link href="/size-guide" sm>Which size?</Link>
                </Row>
                <SegmentedControl name="size" defaultValue="350" aria-labelledby="size-label" wFull>
                  <SegmentedControlItem value="250">250 ml</SegmentedControlItem>
                  <SegmentedControlItem value="350">350 ml</SegmentedControlItem>
                  <SegmentedControlItem value="450" disabled>450 ml</SegmentedControlItem>
                </SegmentedControl>
                <Text xs tertiary>450 ml is back from the kiln on January 8.</Text>
              </Col>

              <Row>
                <Card sm noPadding row itemsCenter noGap noShrink role="group" aria-label="Quantity">
                  <IconButton type="button" md ghost secondary aria-label="One less" disabled={qty <= 1}
                              onClick={() => setQty((q) => Math.max(1, q - 1))}><MinusIcon /></IconButton>
                  <Text tag="output" textCenter tabularNums aria-live="polite" className="w-8">{qty}</Text>
                  <IconButton type="button" md ghost secondary aria-label="One more" onClick={() => setQty((q) => q + 1)}><PlusIcon /></IconButton>
                </Card>
                <Button type="submit" filled md flex1>Add to cart, ${34 * qty}</Button>
                <IconButton type="button" md aria-label="Save for later" aria-pressed={saved} danger={saved}
                            onClick={() => setSaved((s) => !s)}><HeartIcon /></IconButton>
              </Row>

              <Col tag="ul" sm>
                {[[<TruckIcon key="t" />, "Ships in 2 to 3 days, wrapped in recycled paper"],
                  [<ReturnIcon key="r" />, "Free returns within 30 days"],
                  [<SparkIcon key="s" />, "Every piece is thrown by hand, so yours is one of a kind"]].map(([icon, text]) => (
                  <Row key={String(text)} tag="li" sm>
                    <Text tag="span" secondary>{icon}</Text>
                    <Text sm>{text}</Text>
                  </Row>
                ))}
              </Col>

              <Accordion>
                <AccordionItem title="Size and material">
                  <Text>9.5 cm tall, 8 cm across, 350 ml to the brim. Stoneware fired to 1,260 °C, so it does not soak up water.</Text>
                </AccordionItem>
                <AccordionItem title="Care">
                  <Text>Safe in the dishwasher, microwave and oven. Avoid going straight from the freezer to a hot oven.</Text>
                </AccordionItem>
                <AccordionItem title="Shipping and returns">
                  <Text>Free from $150 in Europe, $9 below that. Send it back unused within 30 days for a full refund.</Text>
                </AccordionItem>
              </Accordion>
            </Col>
          </Row>

          <Col>
            <Title tag="h2" lg>Pairs well with</Title>
            <Grid4 className="max-tablet:grid-cols-4 max-mobile:grid-cols-2">
              {related.map((r) => (
                <Col key={r.href} href={r.href} sm>
                  <Img src={shot(r.img)} width={800} height={800} wFull aspectSquare alt="" />
                  <Row justifyBetween>
                    <Text sm fontMedium>{r.name}</Text>
                    <Text sm tabularNums>{r.price}</Text>
                  </Row>
                </Col>
              ))}
            </Grid4>
          </Col>
        </Col>
      </Container>
    </Section>
  );
}
