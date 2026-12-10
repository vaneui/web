import type { ReactNode } from "react";
import { Col, Container, Grid3, Icon, Section, SectionTitle, Text, Title } from "@vaneui/ui";

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

const features: { title: string; text: string; icon: ReactNode }[] = [
  { title: "Projects", text: "Boards, lists and timelines that share one set of tasks.", icon: <Svg><rect x="3" y="4" width="7" height="16" rx="1" /><rect x="14" y="4" width="7" height="10" rx="1" /></Svg> },
  { title: "Docs", text: "Specs and meeting notes next to the work they describe.", icon: <Svg><path d="M7 3h7l5 5v13H7z" /><path d="M14 3v5h5M10 13h6M10 17h6" /></Svg> },
  { title: "Automations", text: "Move tasks, assign people and post updates when a rule matches.", icon: <Svg><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></Svg> },
  { title: "Reports", text: "Progress and workload charts that update as work moves.", icon: <Svg><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></Svg> },
  { title: "Integrations", text: "Connect GitHub, Slack and 40 other tools in two clicks.", icon: <Svg><path d="M9 7V3M15 7V3M6 7h12v4a6 6 0 0 1-12 0zM12 17v4" /></Svg> },
  { title: "Permissions", text: "Roles for each workspace and project, with an audit log.", icon: <Svg><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></Svg> },
];

export function FeaturesGrid() {
  return (
    <Section>
      <Container itemsStretch>
        <Col xl>
          <Col className="max-w-2xl">
            <SectionTitle xl className="text-balance">The tools your team uses every day, already connected</SectionTitle>
            <Text lg secondary>Plan the work, write it down and see how it is going, without switching apps.</Text>
          </Col>
          <Grid3 lg>
            {features.map((f) => (
              <Col key={f.title} sm>
                <Icon lg padding primary filled>{f.icon}</Icon>
                <Title>{f.title}</Title>
                <Text secondary>{f.text}</Text>
              </Col>
            ))}
          </Grid3>
        </Col>
      </Container>
    </Section>
  );
}
