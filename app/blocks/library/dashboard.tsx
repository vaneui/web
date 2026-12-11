import {
  Button, Card, Grid4, IconButton, Menu, MenuItem, Row, SegmentedControl, SegmentedControlItem, Stack, Title,
} from "@vaneui/ui";
import { AccountsAtRiskCard } from "./accounts-at-risk";
import { ChurnReasonsCard } from "./churn-reasons";
import { CohortHeatmapCard } from "./cohort-heatmap";
import { IconRail, railNav } from "./icon-rail";
import { StatSimpleCard } from "./stat-simple";
import { Svg } from "./_shared";

const kpis = [
  { label: "Net revenue retention", value: "112%", change: "+3 pts", good: true, note: "vs last quarter" },
  { label: "Logo churn", value: "1.9%", change: "-0.4 pts", good: true, note: "vs last month" },
  { label: "Revenue at risk", value: "$8,350", change: "12 accounts", good: false, note: "flagged this week" },
  { label: "Expansion revenue", value: "$14,200", change: "+18%", good: true, note: "vs last month" },
];

export function Dashboard({ current = "/retention" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary className="min-h-dvh">
      <IconRail current={current} tabletHide />

      <Card tag="main" flex1 noPadding noGap minW0 className="m-2 tablet:ml-0">
        <Row sm padding justifyBetween borderB flexWrap className="min-h-14">
          <Row sm>
            <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
              {railNav.map((item) => (
                <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
              ))}
            </Menu>
            <Title tag="h1">Retention</Title>
          </Row>
          <Row sm>
            <SegmentedControl aria-label="Period" defaultValue="6m" mobileHide>
              <SegmentedControlItem value="6m">6 months</SegmentedControlItem>
              <SegmentedControlItem value="12m">12 months</SegmentedControlItem>
            </SegmentedControl>
            <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Export</Button>
          </Row>
        </Row>

        <Stack flexNoWrap>
          <Grid4 tabularNums className="max-tablet:grid-cols-2">
            {kpis.map((k) => <StatSimpleCard key={k.label} stat={k} />)}
          </Grid4>

          <Row itemsStretch desktopStack>
            <CohortHeatmapCard flex1 minW0 />

            <ChurnReasonsCard desktopWFull className="w-[320px]" />
          </Row>

          <AccountsAtRiskCard />
        </Stack>
      </Card>
    </Row>
  );
}
