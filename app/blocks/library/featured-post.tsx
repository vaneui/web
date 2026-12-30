import { Badge, Card, Col, Img, Link, Row, Stack, Text, Title, type CardProps } from "@vaneui/ui";
import { Byline, type Post } from "./_blog";

export const featured: Post = {
  href: "/blog/net-retention-slow-year",
  cover: "/images/blocks/blog/retention.svg",
  category: "Metrics",
  title: "Why net retention beats new revenue in a slow year",
  excerpt: "We looked at 2,400 subscription companies through 2026. The ones that grew did it with the customers they already had, and the signs showed up in their seat counts first.",
  author: "Ana Diaz",
  date: "Dec 2, 2026",
  minutes: 8,
};

/** The lead story: cover on the start side, the post beside it; the two stack below 1024px */
export function FeaturedPost({ post = featured, ...props }: { post?: Post } & CardProps) {
  return (
    <Card as="article" noPadding noGap overflowHidden {...props}>
      {/* Side by side while cover and text each get 20rem; in a narrower card they stack at its full width. */}
      <Row noGap itemsStretch flexWrap>
        <Col flex1 className="min-w-[min(20rem,100%)]">
          {/* hFull: beside the text the cover fills the row's height; stacked, it keeps 16:9 */}
          <Img src={post.cover} alt="" width={1200} height={675} sharp wFull hFull aspectVideo />
        </Col>
        <Stack xl gapLg flexNowrap flex1 justifyCenter className="min-w-[min(20rem,100%)]">
          <Col>
            <Row sm>
              <Badge accent>{post.category}</Badge>
              <Text sm secondary>Featured</Text>
            </Row>
            <Title xl as="h3">
              <Link href={post.href} primary noUnderline>{post.title}</Link>
            </Title>
            <Text secondary>{post.excerpt}</Text>
          </Col>
          <Byline post={post} />
        </Stack>
      </Row>
    </Card>
  );
}
