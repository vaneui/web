import { Badge, Button, Col, Row, SegmentedControl, SegmentedControlItem, Stack, Title } from "@vaneui/ui";
import { NotificationListCard } from "./notification-list";
import { WorkspaceMenu, WorkspaceSidebar } from "./workspace-sidebar";

export function SidebarWorkspace({ current = "/inbox" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary minHDvh>
      {/* The page header holds the menu button below 1024px */}
      <WorkspaceSidebar current={current} menuButton={false} />

      {/* The page */}
      <Col tag="main" flex1 minW0 noGap primary borderL>
        <Row paddingX justifyBetween borderB className="h-14">
          <Row sm>
            <WorkspaceMenu current={current} />
            <Title tag="h1">Inbox</Title>
            <Badge accent>5 new</Badge>
          </Row>
          <Button ghost secondary>Mark all read</Button>
        </Row>
        <Stack flexNoWrap>
          <SegmentedControl aria-label="Show" defaultValue="all">
            <SegmentedControlItem value="all">All</SegmentedControlItem>
            <SegmentedControlItem value="mentions">Mentions</SegmentedControlItem>
            <SegmentedControlItem value="alerts">Alerts</SegmentedControlItem>
          </SegmentedControl>
          <NotificationListCard />
        </Stack>
      </Col>
    </Row>
  );
}
