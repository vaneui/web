import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { Article } from "./article";
import { Newsletter } from "./newsletter";
import { Footer } from "./footer";

export function PostPage() {
  return (
    <Col noGap>
      <Navbar current="/notes" />
      <Col noGap tag="main">
        <Article />
        <Newsletter />
      </Col>
      <Footer />
    </Col>
  );
}
