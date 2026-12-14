import { Badge, Card, Col, Img, Link, Text, Title, type CardProps } from "@vaneui/ui";
import { Byline, type Post } from "./_blog";

export const posts: Post[] = [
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

/** One post: cover, topic, title, excerpt and author, with the author line at the bottom of the card */
export function BlogPost({ post = posts[0], ...props }: { post?: Post } & CardProps) {
  return (
    <Card tag="article" noPadding noGap overflowHidden {...props}>
      <Img src={post.cover} alt="" width={1200} height={675} sharp wFull aspectVideo />
      <Col lg flex1 justifyBetween padding>
        <Col sm>
          <Badge>{post.category}</Badge>
          <Title tag="h3">
            <Link href={post.href} primary noUnderline>{post.title}</Link>
          </Title>
          <Text secondary>{post.excerpt}</Text>
        </Col>
        <Byline post={post} />
      </Col>
    </Card>
  );
}
