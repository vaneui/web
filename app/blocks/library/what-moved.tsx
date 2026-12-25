import type { CSSProperties } from "react";
import { Badge, Card, Col, Grid3, Row, Text, type CardProps } from "@vaneui/ui";
import { TrendingDown, TrendingUp } from "lucide-react";

const changes = [
  { label: "MRR", value: "$104,200", delta: "+2.4%", up: true },
  { label: "New trials", value: "86", delta: "+12", up: true },
  { label: "Failed payments", value: "3", delta: "+2", up: false },
];

/** Three numbers that changed since the last visit, each with its change as a badge, in one divided card */
export function WhatMoved(props: CardProps) {
  return (
    <Card noPadding overflowHidden {...props}>
      {/* Three cells across in a card 36rem wide or more, one per row below that: there the
          second term makes the minimum wider than the card, so no row is left half empty */}
      <Grid3 divided autoFit style={{ "--grid-min": "max(12rem, (36rem - 100%) * 999)" } as CSSProperties}>
        {changes.map((c) => (
          <Row key={c.label} justifyBetween padding>
            <Col noGap>
              <Text xs secondary>{c.label}</Text>
              <Text lg fontSemibold tabularNums>{c.value}</Text>
            </Col>
            <Badge success={c.up} danger={!c.up}>{c.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {c.delta}</Badge>
          </Row>
        ))}
      </Grid3>
    </Card>
  );
}
