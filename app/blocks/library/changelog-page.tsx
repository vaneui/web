import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { Changelog } from "./changelog";
import { Newsletter } from "./newsletter";
import { Footer } from "./footer";

export function ChangelogPage() {
  return (
    <Col noGap>
      <Navbar current="/changelog" />
      <Col noGap tag="main">
        <Changelog titleTag="h1" />
        <Newsletter />
      </Col>
      <Footer />
    </Col>
  );
}
