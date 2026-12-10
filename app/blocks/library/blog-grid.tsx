import { Avatar, Badge, Button, Card, Col, Container, Grid3, Img, Link, Row, Section, SectionTitle, Text, Title } from "@vaneui/ui";

type Post = { href: string; cover: string; category: string; title: string; excerpt: string; author: string; file: string; date: string; minutes: number };

const featured: Post = {
  href: "/blog/net-retention-slow-year",
  cover: "/images/blocks/blog/retention.svg",
  category: "Metrics",
  title: "Why net retention beats new revenue in a slow year",
  excerpt: "We looked at 2,400 subscription companies through 2026. The ones that grew did it with the customers they already had, and the signs showed up in their seat counts first.",
  author: "Ana Diaz",
  file: "ana-diaz",
  date: "Dec 2, 2026",
  minutes: 8,
};

const posts: Post[] = [
  {
    href: "/blog/cohorts-without-spreadsheets",
    cover: "/images/blocks/blog/cohorts.svg",
    category: "Guides",
    title: "Reading a cohort chart in five minutes",
    excerpt: "What the diagonal means, which cells to worry about, and the one row your board will ask about.",
    author: "Lee Park",
    file: "lee-park",
    date: "Nov 26, 2026",
    minutes: 5,
  },
  {
    href: "/blog/pricing-pages-compared",
    cover: "/images/blocks/blog/pricing.svg",
    category: "Pricing",
    title: "Pricing pages from 30 subscription companies, compared",
    excerpt: "Three plans still win, but the middle one has moved: here is what the best pages put in it.",
    author: "Priya Shah",
    file: "priya-shah",
    date: "Nov 18, 2026",
    minutes: 9,
  },
  {
    href: "/blog/forecasts-launch",
    cover: "/images/blocks/blog/forecast.svg",
    category: "Product",
    title: "Forecasts: next quarter's revenue from today's data",
    excerpt: "How the new forecasts work, why they show a range, and how close they came on last year's data.",
    author: "Noah Becker",
    file: "noah-becker",
    date: "Nov 4, 2026",
    minutes: 6,
  },
];

const topics = ["All posts", "Metrics", "Guides", "Pricing", "Product"];

function Byline({ post }: { post: Post }) {
  return (
    <Row sm>
      <Avatar sm src={`/images/avatars/${post.file}.svg`} name={post.author} />
      <Col noGap>
        <Text sm fontMedium>{post.author}</Text>
        <Text xs secondary>{post.date}, {post.minutes} min read</Text>
      </Col>
    </Row>
  );
}

export function BlogGrid() {
  return (
    <Section lg>
      <Container itemsStretch>
        <Col xl>
          <Row justifyBetween itemsEnd flexWrap>
            <Col className="max-w-2xl">
              <SectionTitle xl>Notes on subscription revenue</SectionTitle>
              <Text lg secondary>Research, guides and product news from the Fieldnote team.</Text>
            </Col>
            <Row tag="nav" aria-label="Topics" xs flexWrap>
              {topics.map((t, i) => (
                <Button key={t} href={`/blog/${t === "All posts" ? "" : t.toLowerCase()}`} pill filled={i === 0} secondary={i !== 0}>{t}</Button>
              ))}
            </Row>
          </Row>

          <Card tag="article" noPadding noGap overflowHidden>
            <Row noGap itemsStretch tabletStack>
              <Col flex1 minW0>
                <Img src={featured.cover} alt="" width={1200} height={675} sharp wFull aspectVideo />
              </Col>
              <Col lg flex1 justifyCenter padding className="tablet:p-10">
                <Col>
                  <Row sm>
                    <Badge accent>{featured.category}</Badge>
                    <Text sm secondary>Featured</Text>
                  </Row>
                  <Title xl tag="h3">
                    <Link href={featured.href} primary noUnderline>{featured.title}</Link>
                  </Title>
                  <Text secondary>{featured.excerpt}</Text>
                </Col>
                <Byline post={featured} />
              </Col>
            </Row>
          </Card>

          <Grid3>
            {posts.map((p) => (
              <Card key={p.href} tag="article" noPadding noGap overflowHidden>
                <Img src={p.cover} alt="" width={1200} height={675} sharp wFull aspectVideo />
                <Col lg flex1 justifyBetween padding>
                  <Col sm>
                    <Badge>{p.category}</Badge>
                    <Title tag="h3">
                      <Link href={p.href} primary noUnderline>{p.title}</Link>
                    </Title>
                    <Text secondary>{p.excerpt}</Text>
                  </Col>
                  <Byline post={p} />
                </Col>
              </Card>
            ))}
          </Grid3>
        </Col>
      </Container>
    </Section>
  );
}
