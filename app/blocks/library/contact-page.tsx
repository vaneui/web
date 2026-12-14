import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { Contact } from "./contact";
import { Faq } from "./faq";
import { Footer } from "./footer";

export function ContactPage() {
  return (
    <Col noGap>
      <Navbar current="/contact" />
      <Col noGap tag="main">
        <Contact titleTag="h1" />
        <Faq />
      </Col>
      <Footer />
    </Col>
  );
}
