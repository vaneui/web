import { Button, Col, Container, Grid3, Row, Section, SectionTitle, Text } from "@vaneui/ui";
import { FeaturedPost } from "./featured-post";
import { BlogPost, posts } from "./blog-post";

const topics = ["All posts", "Metrics", "Guides", "Pricing", "Product"];

export function BlogGrid({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Row justifyBetween itemsEnd flexWrap>
            <Col className="max-w-2xl">
              <SectionTitle tag={titleTag} xl>Notes on subscription revenue</SectionTitle>
              <Text lg secondary>Research, guides and product news from the Fieldnote team.</Text>
            </Col>
            <Row tag="nav" aria-label="Topics" xs flexWrap>
              {topics.map((t, i) => (
                <Button key={t} href={`/blog/${t === "All posts" ? "" : t.toLowerCase()}`} pill filled={i === 0} secondary={i !== 0}>{t}</Button>
              ))}
            </Row>
          </Row>

          <FeaturedPost />

          <Grid3>
            {posts.map((p) => <BlogPost key={p.href} post={p} />)}
          </Grid3>
        </Col>
      </Container>
    </Section>
  );
}
