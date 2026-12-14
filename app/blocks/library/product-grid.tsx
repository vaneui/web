import { useState } from "react";
import { Chip, Col, Container, Grid4, Row, Section, SectionTitle, Select, Text } from "@vaneui/ui";
import { ProductCard, products, type Product } from "./product-card";

const categories = [
  { id: "all", label: "All" },
  { id: "cups", label: "Mugs and cups" },
  { id: "table", label: "Bowls and plates" },
  { id: "serve", label: "Teapots and jugs" },
  { id: "home", label: "Vases and planters" },
];

const sorters: Record<string, (a: Product, b: Product) => number> = {
  featured: () => 0,
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
};

export function ProductGrid() {
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const shown = products.filter((p) => category === "all" || p.category === category).sort(sorters[sort]);

  return (
    <Section>
      <Container itemsStretch>
        <Col lg>
          <Col xs>
            <Text sm fontMedium secondary>Fernlow ceramics</Text>
            <SectionTitle lg>Stoneware for every day</SectionTitle>
            <Text secondary className="max-w-xl">Thrown by hand in our Porto studio, glazed in small batches. Safe in the dishwasher, oven and microwave.</Text>
          </Col>

          <Row justifyBetween itemsCenter flexWrap>
            <Row sm flexWrap role="group" aria-label="Category">
              {categories.map((c) => (
                <Chip key={c.id} tag="button" type="button" cursorPointer focusVisible primary={category === c.id} filled={category === c.id}
                      aria-pressed={category === c.id} onClick={() => setCategory(c.id)}>
                  {c.label}
                </Chip>
              ))}
            </Row>
            <Row sm>
              <Text sm secondary aria-live="polite" whitespaceNowrap tabularNums>{shown.length} products</Text>
              <Select aria-label="Sort by" value={sort} onChange={(e) => setSort(e.target.value)} autosize>
                <option value="featured">Featured</option>
                <option value="price-asc">Price, low to high</option>
                <option value="price-desc">Price, high to low</option>
                <option value="rating">Best rated</option>
              </Select>
            </Row>
          </Row>

          <Grid4 lg className="max-tablet:grid-cols-3 max-mobile:grid-cols-2">
            {shown.map((p) => <ProductCard key={p.href} product={p} />)}
          </Grid4>
        </Col>
      </Container>
    </Section>
  );
}
