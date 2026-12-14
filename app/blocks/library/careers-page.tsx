import { Col } from "@vaneui/ui";
import { Navbar } from "./navbar";
import { PageIntro } from "./page-intro";
import { Careers } from "./careers";
import { Footer } from "./footer";

const perks = [
  { value: "€1,500", label: "Learning budget each year, books and courses" },
  { value: "30", label: "Days off a year, plus your birthday" },
  { value: "20 weeks", label: "Paid leave for every new parent" },
  { value: "2 days", label: "A week from home, or fully remote in the EU" },
];

export function CareersPage() {
  return (
    <Col noGap>
      <Navbar current="/careers" />
      <Col noGap tag="main">
        <PageIntro
          page="Careers"
          title="Build the numbers finance teams trust"
          text="We are 38 people in Lisbon and Porto. Every role below lists its pay, and most can be done from anywhere in the EU, within two hours of Lisbon time."
          facts={perks}
        />
        <Careers />
      </Col>
      <Footer />
    </Col>
  );
}
