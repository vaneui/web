import { Badge, Card, Col, Grid3, Row, Text, type CardProps } from "@vaneui/ui";
import { DownIcon, UpIcon } from "./_shared";

const changes = [
  { label: "MRR", value: "$104,200", delta: "+2.4%", up: true },
  { label: "New trials", value: "86", delta: "+12", up: true },
  { label: "Failed payments", value: "3", delta: "+2", up: false },
];

/** Three numbers that changed since the last visit, each with its change as a badge, in one divided card */
export function WhatMoved(props: CardProps) {
  return (
    <Card noPadding overflowHidden {...props}>
      <Grid3 divided className="grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))] max-tablet:grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))] max-mobile:grid-cols-[repeat(auto-fit,minmax(12.5rem,1fr))]">
        {changes.map((c) => (
          <Row key={c.label} justifyBetween padding>
            <Col noGap>
              <Text xs secondary>{c.label}</Text>
              <Text lg fontSemibold tabularNums>{c.value}</Text>
            </Col>
            <Badge success={c.up} danger={!c.up}>{c.up ? <UpIcon /> : <DownIcon />} {c.delta}</Badge>
          </Row>
        ))}
      </Grid3>
    </Card>
  );
}
