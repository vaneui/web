import type { CSSProperties } from "react";
import {
  Avatar, AvatarGroup, Breadcrumb, BreadcrumbItem, Button, Card, Col, Divider, Grid4, IconButton, Menu, MenuItem, Row,
  SegmentedControl, SegmentedControlItem, Stack, Text, Title,
} from "@vaneui/ui";
import { AppSidebar, nav, workspace } from "./app-sidebar";
import { CustomerTable } from "./customer-table";
import { PlanBreakdownCard } from "./plan-breakdown";
import { RevenueChartCard } from "./revenue-chart";
import { StatSparkCard } from "./stat-spark";
import { Svg, face } from "./_shared";

const kpis = [
  { label: "Recurring revenue", value: "$128,430", change: "3.0%", up: true, note: "vs last month", spark: [88, 94, 98, 105, 112, 118, 124.6, 128.4] },
  { label: "Active customers", value: "1,284", change: "4.1%", up: true, note: "vs last month", spark: [1102, 1131, 1150, 1178, 1203, 1232, 1251, 1284] },
  { label: "Net retention", value: "112%", change: "3 pts", up: true, note: "vs last quarter", spark: [104, 105, 107, 106, 108, 110, 109, 112] },
  { label: "Churn rate", value: "1.9%", change: "0.4 pts", up: false, note: "vs last month", spark: [2.9, 2.7, 2.8, 2.5, 2.4, 2.3, 2.1, 1.9] },
];

export function RevenueDashboard({ current = "/dashboard" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary className="min-h-dvh" style={{ "--seed-accent": "#2f5bea" } as CSSProperties}>
      <AppSidebar current={current} desktopHide />
      <Card tag="main" flex1 noPadding noGap minW0 className="m-2 ml-0 max-desktop:ml-2">
        <Row paddingX justifyBetween borderB className="h-14">
          <Row sm minW0>
            <Menu trigger={<IconButton desktopShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
              {[...nav, ...workspace].map((item) => (
                <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
              ))}
            </Menu>
            <IconButton desktopHide ghost secondary aria-label="Collapse sidebar"><Svg><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M9 4v16" /></Svg></IconButton>
            <Divider vertical mobileHide className="h-4" />
            <Breadcrumb mobileHide>
              <BreadcrumbItem href="/">Fieldnote</BreadcrumbItem>
              <BreadcrumbItem href="/dashboard">Dashboard</BreadcrumbItem>
              <BreadcrumbItem>Revenue</BreadcrumbItem>
            </Breadcrumb>
          </Row>
          <Row sm>
            <AvatarGroup xs mobileHide aria-label="People with access">
              <Avatar src={face("maya-okafor")} name="Maya Okafor" />
              <Avatar src={face("ravi-menon")} name="Ravi Menon" />
              <Avatar src={face("kenji-sato")} name="Kenji Sato" />
            </AvatarGroup>
            <Button ghost secondary>Share</Button>
            <IconButton ghost secondary aria-label="Notifications"><Svg><path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4" /></Svg></IconButton>
          </Row>
        </Row>

        <Stack lg gapMd flexNoWrap>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Revenue</Title>
              <Text secondary>Good morning, Ana. Here is how Fieldnote did over the last 12 months.</Text>
            </Col>
            <Row sm>
              <Button secondary><Svg size={15}><path d="M12 4v11M7 10l5 5 5-5M5 20h14" /></Svg> Export</Button>
              <Button filled><Svg size={15}><path d="M12 5v14M5 12h14" /></Svg> New report</Button>
            </Row>
          </Row>

          <Row justifyBetween flexWrap>
            <SegmentedControl aria-label="Period" defaultValue="12m">
              <SegmentedControlItem value="12m">12 months</SegmentedControlItem>
              <SegmentedControlItem value="30d">30 days</SegmentedControlItem>
              <SegmentedControlItem value="7d">7 days</SegmentedControlItem>
              <SegmentedControlItem value="24h">24 hours</SegmentedControlItem>
            </SegmentedControl>
            <Row sm flexWrap>
              <Button secondary><Svg size={15}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg> Dec 8, 2025 - Dec 8, 2026</Button>
              <Button secondary><Svg size={15}><path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" /><circle cx="15" cy="6" r="2" /><circle cx="9" cy="12" r="2" /><circle cx="17" cy="18" r="2" /></Svg> Filters</Button>
            </Row>
          </Row>

          <Grid4 tabularNums className="max-tablet:grid-cols-2">
            {kpis.map((k, i) => <StatSparkCard key={k.label} kpi={k} id={`spark-${i}`} />)}
          </Grid4>

          <Row itemsStretch tabletStack tabularNums>
            <RevenueChartCard flex1 minW0 />

            <PlanBreakdownCard tabletWFull className="w-[340px]" />
          </Row>

          <CustomerTable />
        </Stack>
      </Card>
    </Row>
  );
}
