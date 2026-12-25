import { Badge, Card, IconButton, Row, Text, Title } from "@vaneui/ui";
import { Sparkline } from "@vaneui/charts";
import { Ellipsis, TrendingUp } from "lucide-react";

/** A number with its change and a line of the last ten days */
export function StatTrendCard() {
  return (
    <Card tabularNums>
      <Row justifyBetween>
        <Text sm secondary>Recurring revenue</Text>
        <IconButton xs ghost secondary aria-label="More about recurring revenue"><Ellipsis size={14} /></IconButton>
      </Row>
      <Row sm itemsEnd flexWrap>
        <Title tag="p" xl whitespaceNowrap>$128,430</Title>
        <Badge success><TrendingUp size={12} /> 3.0%</Badge>
      </Row>
      <Sparkline area height={56} data={[98, 102, 101, 108, 112, 110, 118, 121, 124.6, 128.4]} aria-label="Recurring revenue, last 10 days" />
    </Card>
  );
}
