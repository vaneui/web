import { Badge, Col, Img, Row, Text, type ColProps } from "@vaneui/ui";
import { ACCENT } from "./_shared";
import { shot } from "./_store";

export type Product = {
  name: string; href: string; img: string; detail: string; price: number; was?: number; isNew?: boolean;
  category: string; rating: number; reviews: number; colors: [string, string][];
};

export const products: Product[] = [
  { name: "Morning mug", href: "/shop/morning-mug", img: "mug-terracotta", detail: "Terracotta, 350 ml", price: 34, category: "cups", rating: 4.9, reviews: 212,
    colors: [["Terracotta", "#b8583c"], ["Treacle", "#2b2322"], ["Moss", "#5b5530"]] },
  { name: "Ramen bowl", href: "/shop/ramen-bowl", img: "bowl-tenmoku", detail: "Tenmoku, 1 l", price: 42, category: "table", rating: 4.8, reviews: 96,
    colors: [["Tenmoku", "#5a3b27"], ["Celadon", "#8fa58f"]] },
  { name: "Bud vase", href: "/shop/bud-vase", img: "vase-moss", detail: "Moss, 18 cm", price: 28, was: 36, category: "home", rating: 4.7, reviews: 58,
    colors: [["Moss", "#4d7339"], ["Terracotta", "#b8583c"]] },
  { name: "Serving dish", href: "/shop/serving-dish", img: "plate-straw", detail: "Straw, 24 cm", price: 38, category: "table", rating: 4.9, reviews: 141,
    colors: [["Straw", "#d8cc8e"], ["Celadon", "#8fa58f"]] },
  { name: "Pouring jug", href: "/shop/pouring-jug", img: "jug-blush", detail: "Blush, 800 ml", price: 56, category: "serve", rating: 4.8, reviews: 37,
    colors: [["Blush", "#ead8d3"]] },
  { name: "Tumbler", href: "/shop/tumbler", img: "tumbler-celadon", detail: "Celadon, 250 ml", price: 24, category: "cups", rating: 4.6, reviews: 73,
    colors: [["Celadon", "#8fa58f"]] },
  { name: "Herb planter", href: "/shop/herb-planter", img: "planter-plum", detail: "Plum, 14 cm", price: 45, was: 52, category: "home", rating: 4.7, reviews: 44,
    colors: [["Plum", "#8a5b86"], ["Sky", "#a9c1d6"]] },
  { name: "Round teapot", href: "/shop/round-teapot", img: "teapot-cream", detail: "Cream, 900 ml", price: 88, isNew: true, category: "serve", rating: 5.0, reviews: 12,
    colors: [["Cream", "#e6e1d6"], ["Treacle", "#2b2322"]] },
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
