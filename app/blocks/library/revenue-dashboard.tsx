import type { CSSProperties } from "react";
import {
  Avatar, AvatarGroup, Breadcrumb, BreadcrumbItem, Button, Card, Col, Divider, Grid4, IconButton, Menu, MenuItem, Row,
  SegmentedControl, SegmentedControlItem, Stack, Text, Title,
} from "@vaneui/ui";
import { Bell, Calendar, Download, MenuIcon, PanelLeft, Plus, SlidersHorizontal } from "lucide-react";
import { AppSidebar, nav, workspace } from "./app-sidebar";
import { CustomerTable } from "./customer-table";
import { PlanBreakdownCard } from "./plan-breakdown";
import { RevenueChartCard } from "./revenue-chart";
import { StatSparkCard } from "./stat-spark";
import { face } from "./_shared";

const kpis = [
  { label: "Recurring revenue", value: "$128,430", change: "3.0%", up: true, note: "vs last month", spark: [88, 94, 98, 105, 112, 118, 124.6, 128.4] },
  { label: "Active customers", value: "1,284", change: "4.1%", up: true, note: "vs last month", spark: [1102, 1131, 1150, 1178, 1203, 1232, 1251, 1284] },
  { label: "Net retention", value: "112%", change: "3 pts", up: true, note: "vs last quarter", spark: [104, 105, 107, 106, 108, 110, 109, 112] },
  { label: "Churn rate", value: "1.9%", change: "0.4 pts", up: false, note: "vs last month", spark: [2.9, 2.7, 2.8, 2.5, 2.4, 2.3, 2.1, 1.9] },
];

export function RevenueDashboard({ current = "/dashboard" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary minHDvh style={{ "--seed-accent": "#2f5bea" } as CSSProperties}>
      <AppSidebar current={current} desktopHide />
      <Card tag="main" flex1 noPadding noGap minW0 className="m-2 ml-0 max-desktop:ml-2">
        <Row paddingX justifyBetween borderB className="h-14">
          <Row sm minW0>
            <Menu trigger={<IconButton desktopShow ghost secondary aria-label="Open navigation"><MenuIcon size={16} /></IconButton>}>
              {[...nav, ...workspace].map((item) => (
                <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
              ))}
            </Menu>
            <IconButton desktopHide ghost secondary aria-label="Collapse sidebar"><PanelLeft size={16} /></IconButton>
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
            <IconButton ghost secondary aria-label="Notifications"><Bell size={16} /></IconButton>
          </Row>
        </Row>

        <Stack lg gapMd flexNoWrap>
          <Row justifyBetween itemsEnd flexWrap>
            <Col xs noGap>
              <Title tag="h1" xl>Revenue</Title>
              <Text secondary>Good morning, Ana. Here is how Fieldnote did over the last 12 months.</Text>
            </Col>
            <Row sm>
              <Button secondary><Download size={15} /> Export</Button>
              <Button filled><Plus size={15} /> New report</Button>
            </Row>
          </Row>

          <Row justifyBetween flexWrap>
            <SegmentedControl aria-label="Period" defaultValue="12m">
              <SegmentedControlItem value="12m">Year</SegmentedControlItem>
              <SegmentedControlItem value="30d">Month</SegmentedControlItem>
              <SegmentedControlItem value="7d">Week</SegmentedControlItem>
              <SegmentedControlItem value="24h">Day</SegmentedControlItem>
            </SegmentedControl>
            <Row sm flexWrap>
              <Button secondary><Calendar size={15} /> Dec 8, 2025 - Dec 8, 2026</Button>
              <Button secondary><SlidersHorizontal size={15} /> Filters</Button>
            </Row>
          </Row>

          <Grid4 tabularNums className="max-mobile:grid-cols-1">
            {kpis.map((k) => <StatSparkCard key={k.label} kpi={k} />)}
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
