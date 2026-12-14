import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { PageIntro } from "./page-intro";
import { Timeline } from "./timeline";
import { TeamGrid } from "./team-grid";
import { CtaBand } from "./cta-band";
import { Footer } from "./footer";

export function AboutPage() {
  return (
    <Col noGap>
      <Navbar current="/about" />
      <Col noGap tag="main">
        <PageIntro />
        <Timeline />
        <TeamGrid />
        <CtaBand />
      </Col>
      <Footer />
    </Col>
  );
}
