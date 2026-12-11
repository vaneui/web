import { Badge, Button, Col, IconButton, Menu, MenuItem, MenuLabel, Row, SegmentedControl, SegmentedControlItem, Stack, Title } from "@vaneui/ui";
import { NotificationListCard } from "./notification-list";
import { WorkspaceSidebar, favorites, workspaceLinks } from "./workspace-sidebar";
import { Svg } from "./_shared";

export function SidebarWorkspace({ current = "/inbox" }: { current?: string }) {
  return (
    <Row noGap itemsStretch secondary className="min-h-dvh">
      <WorkspaceSidebar current={current} />

      {/* The page */}
      <Col tag="main" flex1 minW0 noGap primary borderL>
        <Row paddingX justifyBetween borderB className="h-14">
          <Row sm>
            <Menu trigger={<IconButton tabletShow ghost secondary aria-label="Open navigation"><Svg><path d="M4 6h16M4 12h16M4 18h16" /></Svg></IconButton>}>
              <MenuLabel>Growth team</MenuLabel>
              {[...workspaceLinks, ...favorites].map((item) => (
                <MenuItem key={item.href} href={item.href} aria-current={item.href === current ? "page" : undefined}>{item.label}</MenuItem>
              ))}
            </Menu>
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
