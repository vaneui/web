import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { LegalDoc } from "./legal-doc";
import { Footer } from "./footer";

export function LegalPage() {
  return (
    <Col noGap>
      <Navbar current="/legal" />
      <Col noGap tag="main">
        <LegalDoc />
      </Col>
      <Footer />
    </Col>
  );
}
