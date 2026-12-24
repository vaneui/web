import type { ReactNode } from "react";
import { Button, Col, Container, Grid3, Row, SegmentedControl, SegmentedControlItem, Stack, Text, Title } from "@vaneui/ui";
import { ListSortDescending, Plus, Upload } from "lucide-react";
import { AppHeader } from "./app-header";
import { ReportCard } from "./report-card";

const reports = [
  { href: "/reports/mrr", title: "Monthly recurring revenue", note: "$128,430, up 3.0% this month", kind: "line", owner: "Ana Diaz", avatar: "ana-diaz", updated: "12 min ago", pinned: true },
  { href: "/reports/cohorts", title: "Net retention by cohort", note: "12 monthly cohorts since Jan", kind: "cohort", owner: "Kenji Sato", avatar: "kenji-sato", updated: "1 hour ago", pinned: true },
  { href: "/reports/churn", title: "Churn reasons", note: "Price and missing features lead", kind: "bars", owner: "Sofia Rossi", avatar: "sofia-rossi", updated: "Yesterday" },
  { href: "/reports/expansion", title: "Expansion revenue by plan", note: "Business grew fastest", kind: "stacked", owner: "Ana Diaz", avatar: "ana-diaz", updated: "Dec 8" },
  { href: "/reports/trials", title: "Trial to paid conversion", note: "27% of trials convert", kind: "funnel", owner: "Kenji Sato", avatar: "kenji-sato", updated: "Dec 6" },
  { href: "/reports/regions", title: "Revenue by region", note: "Europe passed North America", kind: "regions", owner: "Sofia Rossi", avatar: "sofia-rossi", updated: "Dec 2" },
] as const;

function Reports() {
  return (
    <>
      <Row justifyBetween itemsEnd flexWrap>
        <Col xs noGap>
          <Title tag="h1" xl>Reports</Title>
          <Text secondary>Saved views of your revenue, shared with the growth team.</Text>
        </Col>
        <Row sm>
          <Button secondary><Upload size={15} /> Import</Button>
          <Button filled><Plus size={15} /> New report</Button>
        </Row>
      </Row>
      <Row justifyBetween flexWrap>
        <SegmentedControl aria-label="Show" defaultValue="all">
          <SegmentedControlItem value="all">All 12</SegmentedControlItem>
          <SegmentedControlItem value="mine">Mine 5</SegmentedControlItem>
          <SegmentedControlItem value="shared">Shared 7</SegmentedControlItem>
        </SegmentedControl>
        <Button secondary><ListSortDescending size={15} /> Last updated</Button>
      </Row>
      <Grid3>
        {reports.map((r) => <ReportCard key={r.href} report={r} />)}
      </Grid3>
    </>
  );
}

export function AppShell({ current = "/reports", children }: { current?: string; children?: ReactNode }) {
  return (
    <Col noGap secondary minHDvh>
      <AppHeader current={current} />
      <Container tag="main" primary transparent flex1 itemsStretch>
        <Stack lg flexNoWrap>
          {children ?? <Reports />}
        </Stack>
      </Container>
    </Col>
  );
}
