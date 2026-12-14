// Helpers the blog blocks share (the post type and the author line). Not a block: a block's copy
// (lib/blocks/flatten.ts) takes in only the declarations it uses.
import { Avatar, Col, Row, Text } from "@vaneui/ui";
import { face } from "./_shared";

export type Post = { href: string; cover: string; category: string; title: string; excerpt: string; author: string; file: string; date: string; minutes: number };

/** Who wrote the post, when, and how long it takes to read */
export function Byline({ post }: { post: Post }) {
  return (
    <Row sm>
      <Avatar sm src={face(post.file)} name={post.author} />
      <Col noGap>
        <Text sm fontMedium>{post.author}</Text>
        <Text xs secondary>{post.date}, {post.minutes} min read</Text>
      </Col>
    </Row>
  );
}
