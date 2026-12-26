import type { ReactNode } from "react";
import { Avatar, Badge, Card, Chip, Col, Divider, Link, Progress, Row, Text, Title, type CardProps } from "@vaneui/ui";

// One term and its value; the list is a <dl>, so screen readers announce the pairs
function Item({ term, itemsCenter, children }: { term: string; itemsCenter?: boolean; children: ReactNode }) {
  return (
    <Row as="div" justifyBetween paddingY itemsStart={!itemsCenter}>
      <Text as="dt" sm secondary whitespaceNowrap>{term}</Text>
      <Col as="dd" xs noGap itemsEnd minW0>{children}</Col>
    </Row>
  );
}

/** A customer's details as a description list: plan, revenue, dates, owner, health and tags, under the name and status */
export function DetailsPanel(props: CardProps) {
  return (
    <Card tabularNums {...props}>
      <Row justifyBetween itemsStart>
        <Row sm minW0>
          <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
            <rect width="36" height="36" rx="9" fill="#5b6b8c" />
            <path d="M9 19a9 9 0 0 1 18 0z" fill="white" />
            <path d="M9 23h18M12 26.5h12" stroke="white" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <Col noGap minW0>
            <Title as="h2" truncate>Halcyon Labs</Title>
            <Text xs secondary>halcyonlabs.com</Text>
          </Col>
        </Row>
        <Badge success dot>Active</Badge>
      </Row>

      <Col as="dl" noGap divided>
        <Item term="Plan"><Text sm fontMedium>Scale, yearly</Text></Item>
        <Item term="MRR">
          <Text sm fontMedium>$12,480</Text>
          <Text xs success>+$700 since September</Text>
        </Item>
        <Item term="Customer since"><Text sm>March 2023</Text></Item>
        <Item term="Next renewal">
          <Text sm>Mar 1, 2027</Text>
          <Text xs secondary>In 77 days</Text>
        </Item>
        <Item term="Owner" itemsCenter>
          <Row xs>
            <Avatar xs src="/images/avatars/sofia-rossi.svg" name="Sofia Rossi" alt="" />
            <Text sm>Sofia Rossi</Text>
          </Row>
        </Item>
        <Item term="Health">
          <Row xs>
            <Progress xs success value={86} aria-label="Health score" className="w-20" />
            <Text sm>86</Text>
          </Row>
        </Item>
        <Item term="Tags">
          <Row xs flexWrap justifyEnd>
            <Chip sm>Enterprise</Chip>
            <Chip sm>EU</Chip>
            <Chip sm>Board pack</Chip>
          </Row>
        </Item>
      </Col>

      <Divider />
      <Row justifyBetween itemsBaseline>
        <Link href="/customers/halcyon-labs/billing" sm>Open in billing</Link>
        <Text xs secondary>Synced 4 minutes ago</Text>
      </Row>
    </Card>
  );
}
