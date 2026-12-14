import { Badge, Col, Img, Row, Text, type ColProps } from "@vaneui/ui";
import { ACCENT } from "./_shared";
import { shot } from "./_store";

export type Product = {
  name: string; href: string; img: string; detail: string; price: number; was?: number; isNew?: boolean;
  category: string; rating: number; reviews: number; colors: [string, string][];
};

export const products: Product[] = [
  { name: "Morning mug", href: "/shop/morning-mug", img: "mug-sage", detail: "Sage, 350 ml", price: 34, category: "cups", rating: 4.9, reviews: 212,
    colors: [["Sage", "#97ad96"], ["Sand", "#d8c6a6"], ["Slate", "#5d6f82"]] },
  { name: "Ramen bowl", href: "/shop/ramen-bowl", img: "bowl-sand", detail: "Speckled sand, 1 l", price: 42, category: "table", rating: 4.8, reviews: 96,
    colors: [["Sand", "#d8c6a6"], ["Cream", "#ece4d4"]] },
  { name: "Bud vase", href: "/shop/bud-vase", img: "vase-terracotta", detail: "Terracotta, 18 cm", price: 28, was: 36, category: "home", rating: 4.7, reviews: 58,
    colors: [["Terracotta", "#c0714f"], ["Blush", "#e3b9a8"]] },
  { name: "Dinner plate", href: "/shop/dinner-plate", img: "plate-cream", detail: "Cream, 27 cm", price: 38, category: "table", rating: 4.9, reviews: 141,
    colors: [["Cream", "#ece4d4"], ["Sand", "#d8c6a6"], ["Slate", "#5d6f82"]] },
  { name: "Pouring jug", href: "/shop/pouring-jug", img: "jug-slate", detail: "Slate, 800 ml", price: 56, category: "serve", rating: 4.8, reviews: 37,
    colors: [["Slate", "#5d6f82"]] },
  { name: "Tumbler pair", href: "/shop/tumbler-pair", img: "tumblers-ink", detail: "Ink and sand, 2 pieces", price: 48, category: "cups", rating: 4.6, reviews: 73,
    colors: [["Ink and sand", "#2f3a48"]] },
  { name: "Herb planter", href: "/shop/herb-planter", img: "planter-cream", detail: "Cream, 14 cm", price: 45, was: 52, category: "home", rating: 4.7, reviews: 44,
    colors: [["Cream", "#ece4d4"], ["Sage", "#97ad96"]] },
  { name: "Low teapot", href: "/shop/low-teapot", img: "teapot-celadon", detail: "Celadon, 900 ml", price: 88, isNew: true, category: "serve", rating: 5.0, reviews: 12,
    colors: [["Celadon", "#a8c3b4"], ["Ink", "#2f3a48"]] },
];

function Star() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 2.5 2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5-4.8-4.6 6.6-.9z" style={{ fill: ACCENT }} />
    </svg>
  );
}

/** One product tile, a link to its page: photo with a sale or new badge, name, price, glazes and rating */
export function ProductCard({ product = products[2], ...props }: { product?: Product } & ColProps) {
  const p = product;
  return (
    <Col href={p.href} sm {...props}>
      <Col relative noGap>
        <Img src={shot(p.img)} width={800} height={800} wFull aspectSquare alt={`${p.name} in ${p.detail.split(",")[0].toLowerCase()}`} />
        {(p.was || p.isNew) && (
          <Row absolute xs className="top-3 left-3">
            {p.was && <Badge danger filled>Save ${p.was - p.price}</Badge>}
            {p.isNew && <Badge filled>New</Badge>}
          </Row>
        )}
      </Col>
      <Col xs noGap>
        <Row justifyBetween itemsStart sm>
          <Text sm fontMedium>{p.name}</Text>
          <Row xs noShrink>
            {p.was && <Text tag="s" sm tertiary tabularNums>${p.was}</Text>}
            <Text sm fontSemibold tabularNums danger={!!p.was}>${p.price}</Text>
          </Row>
        </Row>
        <Text xs secondary>{p.detail}</Text>
      </Col>
      <Row justifyBetween>
        <Row xs aria-label={`${p.colors.length} ${p.colors.length === 1 ? "glaze" : "glazes"}: ${p.colors.map((c) => c[0]).join(", ")}`} role="img">
          {p.colors.map(([name, hex]) => (
            <svg key={name} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <circle cx="7" cy="7" r="6" fill={hex} stroke="currentColor" strokeOpacity="0.2" />
            </svg>
          ))}
        </Row>
        <Row xs>
          <Star />
          <Text xs secondary tabularNums>{p.rating.toFixed(1)} ({p.reviews})</Text>
        </Row>
      </Row>
    </Col>
  );
}
