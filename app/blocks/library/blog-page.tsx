import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { BlogGrid } from "./blog-grid";
import { Newsletter } from "./newsletter";
import { Footer } from "./footer";

export function BlogPage() {
  return (
    <Col noGap>
      <Navbar current="/notes" />
      <Col noGap tag="main">
        <BlogGrid titleTag="h1" />
        <Newsletter />
      </Col>
      <Footer />
    </Col>
  );
}
