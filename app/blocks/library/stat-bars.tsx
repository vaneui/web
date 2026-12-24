import { Badge, Card, Row, Text, Title } from "@vaneui/ui";
import { BarChart } from "@vaneui/charts";
import { TrendingUp } from "lucide-react";

const days = [
  { day: "Fri", trials: 24 }, { day: "Sat", trials: 31 }, { day: "Sun", trials: 28 }, { day: "Mon", trials: 35 },
  { day: "Tue", trials: 22 }, { day: "Wed", trials: 18 }, { day: "Thu", trials: 36 },
];

/** A weekly total with a bar per day, today in the full accent */
export function StatBarsCard() {
  return (
    <Card tabularNums>
      <Row justifyBetween>
        <Text sm secondary>Trials started</Text>
        <Badge success><TrendingUp size={12} /> 12%</Badge>
      </Row>
      <Title tag="p" xl whitespaceNowrap>214</Title>
      <BarChart sm data={days} x="day" highlight={days.length - 1} noYAxis noGrid height={48} aria-label="Trials started per day, last 7 days" />
    </Card>
  );
}
