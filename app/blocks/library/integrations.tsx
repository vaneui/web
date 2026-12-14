import { useState } from "react";
import { Chip, Col, Container, Grid3, Input, Link, Row, Section, SectionTitle, Text } from "@vaneui/ui";
import { SearchIcon } from "./_shared";
import { IntegrationCard, integrations } from "./integration-card";

const categories = ["All", ...Array.from(new Set(integrations.map((i) => i.category)))];

/** An integrations directory: category filter and search over a grid of integration cards */
export function Integrations() {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const shown = integrations.filter((i) =>
    (category === "All" || i.category === category) && i.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Col>
            <SectionTitle xl className="text-balance">Works with the tools you already pay for</SectionTitle>
            <Text lg secondary className="max-w-2xl">
              Connect billing once and Fieldnote rebuilds your history. The rest send alerts where your team reads them and copy the
              numbers to your warehouse and your books.
            </Text>
          </Col>

          <Row justifyBetween flexWrap>
            <Row sm flexWrap role="group" aria-label="Category">
              {categories.map((c) => (
                <Chip key={c} tag="button" type="button" cursorPointer focusVisible primary={category === c} filled={category === c}
                      aria-pressed={category === c} onClick={() => setCategory(c)}>
                  {c}
                </Chip>
              ))}
            </Row>
            <Input aria-label="Search integrations" placeholder="Search integrations" startSection={<SearchIcon />}
                   value={query} onChange={(e) => setQuery(e.target.value)} className="w-64" mobileWFull />
          </Row>

          <Text srOnly aria-live="polite">{shown.length} integrations</Text>
          {shown.length > 0 ? (
            <Grid3 className="max-tablet:grid-cols-2">
              {shown.map((i) => <IntegrationCard key={i.name} integration={i} />)}
            </Grid3>
          ) : (
            <Text secondary textCenter>No integration matches &ldquo;{query}&rdquo;. Try another name, or ask us for it.</Text>
          )}

          <Text secondary>
            Missing one? Everything Fieldnote reads can also come in through the <Link href="/docs/api">REST API</Link>, or{" "}
            <Link href="/contact">ask us to build it</Link>.
          </Text>
        </Col>
      </Container>
    </Section>
  );
}
