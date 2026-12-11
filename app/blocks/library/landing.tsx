import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { HeroCentered } from "./hero-centered";
import { LogoCloud } from "./logo-cloud";
import { FeaturesGrid } from "./features-grid";
import { StatsBand } from "./stats-band";
import { Testimonial } from "./testimonial";
import { CtaBand } from "./cta-band";
import { Footer } from "./footer";

export function Landing() {
  return (
    <Col noGap>
      <Navbar current="/" />
      <Col noGap tag="main">
        <HeroCentered />
        <LogoCloud />
        <FeaturesGrid />
        <StatsBand />
        <Testimonial />
        <CtaBand />
      </Col>
      <Footer />
    </Col>
  );
}
